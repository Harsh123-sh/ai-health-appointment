import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function PatientDashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const [phone, setPhone] = useState(localStorage.getItem("patientPhone") || "");
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    localStorage.removeItem("patientPhone");
    navigate("/login");
  };

  const fetchAppointments = async () => {
    if (!phone) {
      setMessage("Please enter your phone number to view appointments.");
      return;
    }

    try {
      localStorage.setItem("patientPhone", phone);
      const response = await API.get(`/patient-appointments/?phone=${phone}`);
      setAppointments(response.data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to load appointments.");
    }
  };

  const cancelAppointment = async (appointmentId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) return;

    try {
      await API.patch(`/appointments/${appointmentId}/status/`, {
        status: "cancelled",
      });

      fetchAppointments();
    } catch (error) {
      console.error(error);
      setMessage("Failed to cancel appointment.");
    }
  };

  useEffect(() => {
    if (phone) {
      fetchAppointments();
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-700">
              Welcome, {username}
            </h1>
            <p className="mt-2 text-slate-600">
              View your appointments and book new visits.
            </p>
          </div>

          <button
            onClick={logout}
            className="bg-red-600 text-white px-5 py-3 rounded-xl font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="mt-8 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your appointment phone number"
            className="flex-1 border rounded-xl px-4 py-3"
          />

          <button
            onClick={fetchAppointments}
            className="bg-blue-700 text-white px-6 py-3 rounded-xl font-bold"
          >
            Load My Appointments
          </button>

          <Link
            to="/book-appointment"
            className="bg-green-700 text-white px-6 py-3 rounded-xl font-bold text-center"
          >
            Book New
          </Link>
        </div>

        {message && (
          <div className="mt-5 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-xl">
            {message}
          </div>
        )}

        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="p-4 border">Appointment ID</th>
                <th className="p-4 border">Patient</th>
                <th className="p-4 border">Doctor</th>
                <th className="p-4 border">Date</th>
                <th className="p-4 border">Time</th>
                <th className="p-4 border">Symptoms</th>
                <th className="p-4 border">Status</th>
                <th className="p-4 border">Action</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="p-4 border">#{appointment.id}</td>
                  <td className="p-4 border">{appointment.patient_name}</td>
                  <td className="p-4 border">Dr. {appointment.doctor_name}</td>
                  <td className="p-4 border">{appointment.appointment_date}</td>
                  <td className="p-4 border">{appointment.appointment_time}</td>
                  <td className="p-4 border">{appointment.symptoms || "-"}</td>
                  <td className="p-4 border capitalize">{appointment.status}</td>

                  <td className="p-4 border">
                    <div className="flex gap-2">
                      <a
                        href={`http://127.0.0.1:8000/api/appointments/${appointment.id}/receipt/`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold inline-block"
                      >
                        Receipt
                      </a>

                      {appointment.status !== "cancelled" &&
                      appointment.status !== "completed" ? (
                        <button
                        onClick={() => cancelAppointment(appointment.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-slate-400 px-4 py-2">No action</span>
                    )}
                  </div>
                </td>
                </tr>
              ))}
            </tbody>
          </table>

          {appointments.length === 0 && (
            <p className="text-center text-slate-500 mt-6">
              No appointments found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;