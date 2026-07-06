import { useEffect, useState } from "react";
import API from "../services/api";

function BookAppointment() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);

  const [formData, setFormData] = useState({
    department: "",
    doctor: "",
    date: "",
    slot: "",
    name: "",
    phone: "",
    email: "",
    age: "",
    gender: "",
    symptoms: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await API.get("/departments/");
      setDepartments(response.data);
    } catch (error) {
      console.error("Department Error:", error);
      setMessage("Failed to load departments.");
    }
  };

  const fetchDoctors = async (departmentId) => {
    try {
      const response = await API.get(`/doctors/?department=${departmentId}`);
      setDoctors(response.data);
      setSlots([]);
    } catch (error) {
      console.error("Doctor Error:", error);
      setMessage("Failed to load doctors.");
    }
  };

  const fetchSlots = async (doctorId, date) => {
    if (!doctorId || !date) return;

    try {
      const response = await API.get(`/slots/?doctor=${doctorId}&date=${date}`);
      setSlots(response.data);
    } catch (error) {
      console.error("Slot Error:", error);
      setMessage("Failed to load slots.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedForm = {
      ...formData,
      [name]: value,
    };

    if (name === "department") {
      updatedForm.doctor = "";
      updatedForm.slot = "";
      setDoctors([]);
      setSlots([]);
      fetchDoctors(value);
    }

    if (name === "doctor") {
      updatedForm.slot = "";
      setSlots([]);
      fetchSlots(value, updatedForm.date);
    }

    if (name === "date") {
      updatedForm.slot = "";
      setSlots([]);
      fetchSlots(updatedForm.doctor, value);
    }

    setFormData(updatedForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !formData.department ||
      !formData.doctor ||
      !formData.date ||
      !formData.slot ||
      !formData.name ||
      !formData.phone
    ) {
      setMessage("Please fill all required fields.");
      return;
    }

    const selectedSlot = slots.find(
      (slot) => String(slot.id) === String(formData.slot)
    );

    if (!selectedSlot) {
      setMessage("Please select a valid available slot.");
      return;
    }

    try {
      const patientResponse = await API.post("/patients/", {
        name: formData.name,
        phone: formData.phone,
        email: formData.email ? formData.email : null,
        age: formData.age ? Number(formData.age) : null,
        gender: formData.gender ? formData.gender : null,
      });

      const appointmentData = {
        patient: patientResponse.data.id,
        doctor: Number(formData.doctor),
        availability_slot: Number(formData.slot),
        symptoms: formData.symptoms || "",
        appointment_date: formData.date,
        appointment_time: selectedSlot.start_time,
        status: "confirmed",
      };

      console.log("Appointment Data:", appointmentData);

      await API.post("/appointments/", appointmentData);

      setMessage("Appointment booked successfully!");

      setFormData({
        department: "",
        doctor: "",
        date: "",
        slot: "",
        name: "",
        phone: "",
        email: "",
        age: "",
        gender: "",
        symptoms: "",
      });

      setDoctors([]);
      setSlots([]);
    } catch (error) {
      console.error("Booking Error:", error.response?.data || error.message);
      setMessage(JSON.stringify(error.response?.data || "Appointment booking failed."));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-blue-700">
          Book Doctor Appointment
        </h1>

        <p className="mt-2 text-slate-600">
          Select department, doctor, date, slot, and patient details.
        </p>

        {message && (
          <div className="mt-5 rounded-lg bg-blue-50 border border-blue-200 p-4 text-blue-700 font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block font-semibold mb-2">Department *</label>
            <select name="department" value={formData.department} onChange={handleChange} className="w-full border rounded-xl px-4 py-3">
              <option value="">Select Department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">Doctor *</label>
            <select name="doctor" value={formData.doctor} onChange={handleChange} className="w-full border rounded-xl px-4 py-3">
              <option value="">Select Doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">Date *</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div>
            <label className="block font-semibold mb-2">Available Slot *</label>
            <select name="slot" value={formData.slot} onChange={handleChange} className="w-full border rounded-xl px-4 py-3">
              <option value="">Select Slot</option>
              {slots.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  {slot.start_time} - {slot.end_time}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">Patient Name *</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter patient name" className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div>
            <label className="block font-semibold mb-2">Phone *</label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter phone number" className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div>
            <label className="block font-semibold mb-2">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter email" className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div>
            <label className="block font-semibold mb-2">Age</label>
            <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Enter age" className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div>
            <label className="block font-semibold mb-2">Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full border rounded-xl px-4 py-3">
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold mb-2">Symptoms</label>
            <textarea name="symptoms" value={formData.symptoms} onChange={handleChange} placeholder="Enter symptoms" rows="4" className="w-full border rounded-xl px-4 py-3" />
          </div>

          <div className="md:col-span-2">
            <button type="submit" className="w-full bg-blue-700 text-white font-bold py-4 rounded-xl hover:bg-blue-800">
              Book Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookAppointment;