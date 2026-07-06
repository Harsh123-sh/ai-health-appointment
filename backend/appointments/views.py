import traceback
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
import google.generativeai as genai
from django.conf import settings
from django.core.mail import send_mail
from django.conf import settings
from django.http import FileResponse
from reportlab.pdfgen import canvas
from io import BytesIO

from .models import Department, Doctor, DoctorAvailability, Patient, Appointment
from .serializers import (
    DepartmentSerializer,
    DoctorSerializer,
    DoctorAvailabilitySerializer,
    PatientSerializer,
    AppointmentSerializer,
)


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer


class DoctorViewSet(viewsets.ModelViewSet):
    serializer_class = DoctorSerializer

    def get_queryset(self):
        queryset = Doctor.objects.all()
        department = self.request.query_params.get("department")

        if department:
            queryset = queryset.filter(department_id=department)

        return queryset


class DoctorAvailabilityViewSet(viewsets.ModelViewSet):
    serializer_class = DoctorAvailabilitySerializer

    def get_queryset(self):
        booked_slot_ids = Appointment.objects.values_list(
            "availability_slot_id", flat=True
        )

        queryset = DoctorAvailability.objects.filter(
            is_booked=False
        ).exclude(
            id__in=booked_slot_ids
        )

        doctor = self.request.query_params.get("doctor")
        date = self.request.query_params.get("date")

        if doctor:
            queryset = queryset.filter(doctor_id=doctor)

        if date:
            queryset = queryset.filter(date=date)

        return queryset


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer


class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all().order_by("-created_at")
    serializer_class = AppointmentSerializer

    def perform_create(self, serializer):
        appointment = serializer.save()

        if appointment.availability_slot:
            appointment.availability_slot.is_booked = True
            appointment.availability_slot.save()
        send_appointment_email(appointment)


@api_view(["POST"])
def chatbot_response(request):

    message = request.data.get("message", "").strip().lower()
    session = request.data.get("session", {})

    if not message:
        return Response({"reply": "Please type a message.", "session": session})

    step = session.get("step", "start")

    if step == "start":
        if "appointment" in message or "book" in message:
            departments = Department.objects.all()
            department_names = ", ".join([d.name for d in departments])

            session = {"step": "ask_department"}

            return Response({
                "reply": f"Sure. Please choose department: {department_names}",
                "session": session
            })

        ai_reply = get_gemini_reply(message)

        return Response({
            "reply": ai_reply,
            "session": session
        })

    if step == "ask_department":
        department = Department.objects.filter(name__icontains=message).first()

        if not department:
            departments = Department.objects.all()
            department_names = ", ".join([d.name for d in departments])
            return Response({
                "reply": f"Department not found. Choose from: {department_names}",
                "session": session
            })

        doctor = Doctor.objects.filter(
            department=department,
            is_available=True
        ).first()

        if not doctor:
            return Response({
                "reply": "No doctor available in this department.",
                "session": session
            })

        session["department_id"] = department.id
        session["doctor_id"] = doctor.id
        session["department_name"] = department.name
        session["doctor_name"] = doctor.name
        session["step"] = "ask_date"

        return Response({
            "reply": f"Selected {department.name}. Doctor: Dr. {doctor.name}. Enter date in YYYY-MM-DD format.",
            "session": session
        })

    if step == "ask_date":
        appointment_date = message

        booked_slot_ids = Appointment.objects.values_list(
            "availability_slot_id", flat=True
        )

        slots = DoctorAvailability.objects.filter(
            doctor_id=session.get("doctor_id"),
            date=appointment_date,
            is_booked=False
        ).exclude(
            id__in=booked_slot_ids
        ).order_by("start_time")

        if not slots.exists():
            return Response({
                "reply": "No slots available on this date. Enter another date in YYYY-MM-DD format.",
                "session": session
            })

        session["appointment_date"] = appointment_date
        session["available_slots"] = [
            {
                "id": slot.id,
                "start_time": str(slot.start_time),
                "end_time": str(slot.end_time),
            }
            for slot in slots
        ]
        session["step"] = "ask_slot"

        slot_text = "\n".join([
            f"{index + 1}. {slot.start_time} - {slot.end_time}"
            for index, slot in enumerate(slots)
        ])

        return Response({
            "reply": f"Available slots:\n{slot_text}\n\nPlease type slot number.",
            "session": session
        })

    if step == "ask_slot":
        try:
            slot_number = int(message)
        except ValueError:
            return Response({
                "reply": "Please type a valid slot number.",
                "session": session
            })

        available_slots = session.get("available_slots", [])

        if slot_number < 1 or slot_number > len(available_slots):
            return Response({
                "reply": "Invalid slot number. Please choose a valid slot number.",
                "session": session
            })

        selected_slot = available_slots[slot_number - 1]

        session["slot_id"] = selected_slot["id"]
        session["appointment_time"] = selected_slot["start_time"]
        session["appointment_end_time"] = selected_slot["end_time"]
        session["step"] = "ask_patient"

        return Response({
            "reply": "Slot selected. Please enter your name, phone, and email like this: Rohit, 7898574859, rohit@example.com",
            "session": session
        })

        if step == "ask_patient":
            parts = [x.strip() for x in message.split(",")]

        if len(parts) < 2:
            return Response({
                "reply": "Please enter name, phone, and email in this format: Rohit, 7898574859, rohit@example.com",
                "session": session
            })

        name = parts[0]
        phone = parts[1]
        email = parts[2] if len(parts) > 2 else ""

        session["patient_name"] = name.title()
        session["patient_phone"] = phone
        session["patient_email"] = email
        session["step"] = "ask_symptoms"

        return Response({
            "reply": "Please describe your symptoms.",
            "session": session
        })

    if step == "ask_symptoms":
        session["symptoms"] = message
        session["step"] = "confirm_booking"

        summary = (
            f"Please confirm your appointment:\n\n"
            f"Patient: {session.get('patient_name')}\n"
            f"Phone: {session.get('patient_phone')}\n"
            f"Department: {session.get('department_name')}\n"
            f"Doctor: Dr. {session.get('doctor_name')}\n"
            f"Date: {session.get('appointment_date')}\n"
            f"Time: {session.get('appointment_time')} - {session.get('appointment_end_time')}\n"
            f"Symptoms: {session.get('symptoms')}\n\n"
            f"Type CONFIRM to book."
        )

        return Response({
            "reply": summary,
            "session": session
        })

    if step == "confirm_booking":
        if message != "confirm":
            return Response({
                "reply": "Booking not confirmed. Type CONFIRM to book.",
                "session": session
            })

        slot = DoctorAvailability.objects.get(id=session.get("slot_id"))

        if slot.is_booked or Appointment.objects.filter(availability_slot=slot).exists():
            slot.is_booked = True
            slot.save()

            session["step"] = "ask_date"

            return Response({
                "reply": "Sorry, this slot is already booked. Please enter another date.",
                "session": session
            })

        patient = Patient.objects.create(
            name=session.get("patient_name"),
            phone=session.get("patient_phone"),
            email=session.get("patient_email", ""),
        )

        appointment = Appointment.objects.create(
            patient=patient,
            doctor_id=session.get("doctor_id"),
            availability_slot=slot,
            symptoms=session.get("symptoms", ""),
            appointment_date=session.get("appointment_date"),
            appointment_time=session.get("appointment_time"),
            status="confirmed",
        )

        send_appointment_email(appointment)

        slot.is_booked = True
        slot.save()

        session = {"step": "completed"}

        return Response({
            "reply": f"Appointment booked successfully. Appointment ID: {appointment.id}",
            "session": session
        })

    ai_reply = get_gemini_reply(message)
    return Response({
        "reply": ai_reply,
        "session": session
    })
def get_gemini_reply(user_message):
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = f"""
You are Nexora Health AI.
Give basic health guidance only.
Do not give final diagnosis.
Recommend correct doctor department.
User message: {user_message}
"""

        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        print("========== GEMINI ERROR ==========")
        traceback.print_exc()
        print("==================================")

        if "skin" in user_message or "allergy" in user_message:
            return "For skin allergy, you should consult a Dermatologist. If you have swelling, breathing trouble, or severe rash, seek urgent medical help."

        if "fever" in user_message or "headache" in user_message:
            return "For fever and headache, you should consult a General Physician. Drink fluids, rest, and monitor your temperature. If symptoms continue or become severe, visit a doctor."

        return "AI service is temporarily unavailable, but I can still help you book an appointment. Type: I want to book appointment."
def send_appointment_email(appointment, email_type="confirmed"):
    if not appointment.patient.email:
        return

    if email_type == "confirmed":
        subject = "Appointment Confirmed"
        intro = "Your appointment has been confirmed."

    elif email_type == "cancelled":
        subject = "Appointment Cancelled"
        intro = "Your appointment has been cancelled."

    elif email_type == "completed":
        subject = "Appointment Completed"
        intro = "Your appointment has been marked as completed."

    else:
        subject = "Appointment Update"
        intro = "Your appointment has been updated."

    message = (
        f"Hello {appointment.patient.name},\n\n"
        f"{intro}\n\n"
        f"Appointment Details:\n"
        f"Appointment ID: {appointment.id}\n"
        f"Doctor: Dr. {appointment.doctor.name}\n"
        f"Date: {appointment.appointment_date}\n"
        f"Time: {appointment.appointment_time}\n"
        f"Status: {appointment.status}\n"
        f"Symptoms: {appointment.symptoms or '-'}\n\n"
        f"Thank you,\n"
        f"Nexora Health AI"
    )

    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [appointment.patient.email],
        fail_silently=True,
    )

@api_view(["GET"])
def patient_appointments(request):
    phone = request.query_params.get("phone")

    if not phone:
        return Response({
            "error": "Phone number is required."
        }, status=400)

    appointments = Appointment.objects.filter(
        patient__phone=phone
    ).order_by("-created_at")

    data = []

    for appointment in appointments:
        data.append({
            "id": appointment.id,
            "patient_name": appointment.patient.name,
            "doctor_name": appointment.doctor.name,
            "appointment_date": appointment.appointment_date,
            "appointment_time": appointment.appointment_time,
            "symptoms": appointment.symptoms,
            "status": appointment.status,
        })

    return Response(data)

@api_view(["PATCH"])
def update_appointment_status(request, appointment_id):
    new_status = request.data.get("status")

    if new_status not in ["pending", "confirmed", "cancelled", "completed"]:
        return Response({"error": "Invalid status."}, status=400)

    try:
        appointment = Appointment.objects.get(id=appointment_id)
    except Appointment.DoesNotExist:
        return Response({"error": "Appointment not found."}, status=404)

    appointment.status = new_status
    appointment.save()

    if new_status == "cancelled" and appointment.availability_slot:
        appointment.availability_slot.is_booked = False
        appointment.availability_slot.save()

    if new_status == "cancelled":
        send_appointment_email(appointment, "cancelled")

    if new_status == "completed":
        send_appointment_email(appointment, "completed")

    return Response({
        "message": "Appointment status updated successfully.",
        "id": appointment.id,
        "status": appointment.status,
    })


@api_view(["GET", "PUT"])
def patient_profile(request):
    phone = request.query_params.get("phone")

    if not phone:
        return Response({"error": "Phone number is required."}, status=400)

    patient = Patient.objects.filter(phone=phone).first()

    if not patient:
        return Response({"error": "Patient not found."}, status=404)

    if request.method == "GET":
        return Response({
            "id": patient.id,
            "name": patient.name,
            "phone": patient.phone,
            "email": patient.email,
            "age": patient.age,
            "gender": patient.gender,
            "date_of_birth": patient.date_of_birth,
            "blood_group": patient.blood_group,
            "address": patient.address,
            "emergency_contact": patient.emergency_contact,
            "allergies": patient.allergies,
            "medical_history": patient.medical_history,
        })

    if request.method == "PUT":
        patient.name = request.data.get("name", patient.name)
        patient.email = request.data.get("email", patient.email)
        patient.age = request.data.get("age", patient.age)
        patient.gender = request.data.get("gender", patient.gender)
        patient.date_of_birth = request.data.get("date_of_birth", patient.date_of_birth)
        patient.blood_group = request.data.get("blood_group", patient.blood_group)
        patient.address = request.data.get("address", patient.address)
        patient.emergency_contact = request.data.get(
            "emergency_contact",
            patient.emergency_contact
        )
        patient.allergies = request.data.get("allergies", patient.allergies)
        patient.medical_history = request.data.get(
            "medical_history",
            patient.medical_history
        )
        patient.save()

        return Response({"message": "Profile updated successfully."})   


@api_view(["GET"])
def analytics_dashboard(request):
    total_appointments = Appointment.objects.count()
    confirmed_appointments = Appointment.objects.filter(status="confirmed").count()
    completed_appointments = Appointment.objects.filter(status="completed").count()
    cancelled_appointments = Appointment.objects.filter(status="cancelled").count()

    total_patients = Patient.objects.count()
    total_doctors = Doctor.objects.count()
    total_departments = Department.objects.count()

    department_data = []

    departments = Department.objects.all()

    for department in departments:
        count = Appointment.objects.filter(
            doctor__department=department
        ).count()

        department_data.append({
            "department": department.name,
            "appointments": count,
        })

    doctor_data = []

    doctors = Doctor.objects.all()

    for doctor in doctors:
        count = Appointment.objects.filter(
            doctor=doctor
        ).count()

        doctor_data.append({
            "doctor": doctor.name,
            "appointments": count,
        })

    return Response({
        "total_appointments": total_appointments,
        "confirmed_appointments": confirmed_appointments,
        "completed_appointments": completed_appointments,
        "cancelled_appointments": cancelled_appointments,
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_departments": total_departments,
        "department_data": department_data,
        "doctor_data": doctor_data,
    })


@api_view(["GET"])
def test_gemini(request):
    return Response({
        "reply": get_gemini_reply("Reply with exactly these words only: Gemini working successfully")
    })


@api_view(["GET"])
def appointment_receipt(request, appointment_id):
    try:
        appointment = Appointment.objects.get(id=appointment_id)
    except Appointment.DoesNotExist:
        return Response({"error": "Appointment not found."}, status=404)

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer)

    pdf.setTitle("Appointment Receipt")

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(180, 800, "Appointment Receipt")

    pdf.setFont("Helvetica", 12)
    pdf.drawString(80, 750, f"Appointment ID: {appointment.id}")
    pdf.drawString(80, 725, f"Patient: {appointment.patient.name}")
    pdf.drawString(80, 700, f"Phone: {appointment.patient.phone}")
    pdf.drawString(80, 675, f"Email: {appointment.patient.email or '-'}")
    pdf.drawString(80, 650, f"Doctor: Dr. {appointment.doctor.name}")
    pdf.drawString(80, 625, f"Date: {appointment.appointment_date}")
    pdf.drawString(80, 600, f"Time: {appointment.appointment_time}")
    pdf.drawString(80, 575, f"Status: {appointment.status}")
    pdf.drawString(80, 550, f"Symptoms: {appointment.symptoms or '-'}")

    pdf.drawString(80, 500, "Thank you,")
    pdf.drawString(80, 480, "Nexora Health AI")

    pdf.save()
    buffer.seek(0)

    return FileResponse(
        buffer,
        as_attachment=True,
        filename=f"appointment_{appointment.id}_receipt.pdf"
    )