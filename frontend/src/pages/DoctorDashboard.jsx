import { useEffect, useState } from "react";
import API from "../services/api";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/appointments/");
      setAppointments(response.data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to load appointments.");
    }
  };

  const updateStatus = async (appointmentId, status) => {
    try {
      await API.patch(`/appointments/${appointmentId}/status/`, {
        status,
      });

      fetchAppointments();
    } catch (error) {
      console.error(error);
      setMessage("Failed to update appointment status.");
    }
  };

  const today = new Date().toISOString().split("T")[0];

  const todayAppointments = appointments.filter(
    (appointment) => appointment.appointment_date === today
  );

  const upcomingAppointments = appointments.filter(
    (appointment) =>
      appointment.appointment_date > today &&
      appointment.status !== "cancelled"
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "completed"
  );

  const cancelledAppointments = appointments.filter(
    (appointment) => appointment.status === "cancelled"
  );

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-blue-700">
            Doctor Dashboard
          </h1>

          <p className="mt-2 text-slate-600">
            View, manage, complete, and cancel patient appointments.
          </p>

          {message && (
            <div className="mt-5 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-8">
            <div className="bg-blue-50 rounded-2xl p-6">
              <p className="text-slate-500">Today</p>
              <h2 className="text-4xl font-bold text-blue-700">
                {todayAppointments.length}
              </h2>
            </div>

            <div className="bg-green-50 rounded-2xl p-6">
              <p className="text-slate-500">Upcoming</p>
              <h2 className="text-4xl font-bold text-green-700">
                {upcomingAppointments.length}
              </h2>
            </div>

            <div className="bg-purple-50 rounded-2xl p-6">
              <p className="text-slate-500">Completed</p>
              <h2 className="text-4xl font-bold text-purple-700">
                {completedAppointments.length}
              </h2>
            </div>

            <div className="bg-red-50 rounded-2xl p-6">
              <p className="text-slate-500">Cancelled</p>
              <h2 className="text-4xl font-bold text-red-600">
                {cancelledAppointments.length}
              </h2>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="p-4 border">ID</th>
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
                      {appointment.status !== "cancelled" &&
                      appointment.status !== "completed" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              updateStatus(appointment.id, "completed")
                            }
                            className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm"
                          >
                            Complete
                          </button>

                          <button
                            onClick={() =>
                              updateStatus(appointment.id, "cancelled")
                            }
                            className="bg-red-600 text-white px-3 py-2 rounded-lg text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">No action</span>
                      )}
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
    </div>
  );
}

export default DoctorDashboard;