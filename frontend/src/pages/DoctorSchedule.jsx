import { useEffect, useState } from "react";
import API from "../services/api";

function DoctorSchedule() {
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    doctor: "",
    date: "",
    start_time: "",
    end_time: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchDoctors();
    fetchSlots();
  }, []);

  const fetchDoctors = async () => {
    const response = await API.get("/doctors/");
    setDoctors(response.data);
  };

  const fetchSlots = async () => {
    const response = await API.get("/slots/");
    setSlots(response.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createSlot = async (e) => {
    e.preventDefault();

    if (!form.doctor || !form.date || !form.start_time || !form.end_time) {
      setMessage("Please fill all fields.");
      return;
    }

    try {
      await API.post("/slots/", {
        doctor: form.doctor,
        date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        is_booked: false,
      });

      setMessage("Slot created successfully.");
      setForm({ doctor: "", date: "", start_time: "", end_time: "" });
      fetchSlots();
    } catch (error) {
      console.error(error);
      setMessage("Failed to create slot.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-blue-700">
          Doctor Schedule Management
        </h1>

        <p className="mt-2 text-slate-600">
          Create and view doctor availability slots.
        </p>

        {message && (
          <div className="mt-5 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-xl">
            {message}
          </div>
        )}

        <form onSubmit={createSlot} className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            name="doctor"
            value={form.doctor}
            onChange={handleChange}
            className="border rounded-xl px-4 py-3"
          >
            <option value="">Select Doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                Dr. {doctor.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="border rounded-xl px-4 py-3"
          />

          <input
            type="time"
            name="start_time"
            value={form.start_time}
            onChange={handleChange}
            className="border rounded-xl px-4 py-3"
          />

          <input
            type="time"
            name="end_time"
            value={form.end_time}
            onChange={handleChange}
            className="border rounded-xl px-4 py-3"
          />

          <button className="md:col-span-4 bg-blue-700 text-white py-3 rounded-xl font-bold">
            Create Slot
          </button>
        </form>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="p-4 border">Doctor</th>
                <th className="p-4 border">Date</th>
                <th className="p-4 border">Start</th>
                <th className="p-4 border">End</th>
                <th className="p-4 border">Booked</th>
              </tr>
            </thead>

            <tbody>
              {slots.map((slot) => (
                <tr key={slot.id}>
                  <td className="p-4 border">Dr. {slot.doctor_name}</td>
                  <td className="p-4 border">{slot.date}</td>
                  <td className="p-4 border">{slot.start_time}</td>
                  <td className="p-4 border">{slot.end_time}</td>
                  <td className="p-4 border">
                    {slot.is_booked ? "Yes" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {slots.length === 0 && (
            <p className="text-center text-slate-500 mt-6">
              No available slots found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorSchedule;