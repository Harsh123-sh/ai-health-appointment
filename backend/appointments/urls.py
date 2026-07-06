from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DepartmentViewSet,
    DoctorViewSet,
    DoctorAvailabilityViewSet,
    PatientViewSet,
    AppointmentViewSet,
    chatbot_response,
    patient_appointments,
    update_appointment_status,
    patient_profile,
    analytics_dashboard,
    test_gemini,
    appointment_receipt,
)

router = DefaultRouter()

router.register("departments", DepartmentViewSet, basename="departments")
router.register("doctors", DoctorViewSet, basename="doctors")
router.register("slots", DoctorAvailabilityViewSet, basename="slots")
router.register("patients", PatientViewSet, basename="patients")
router.register("appointments", AppointmentViewSet, basename="appointments")

urlpatterns = [
    path("chatbot/", chatbot_response, name="chatbot"),
    path("patient-appointments/", patient_appointments, name="patient-appointments"),
    path("patient-profile/", patient_profile, name="patient-profile"),
    path("analytics/", analytics_dashboard, name="analytics-dashboard"),
    path("test-gemini/", test_gemini, name="test-gemini"),
    path(
        "appointments/<int:appointment_id>/status/",
        update_appointment_status,
        name="update-appointment-status"
    ),
    path(
        "appointments/<int:appointment_id>/receipt/",
        appointment_receipt,
        name="appointment-receipt"
    ),
    path("", include(router.urls)),
    
]