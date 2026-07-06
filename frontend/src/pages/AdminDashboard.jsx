import { useEffect, useState } from "react";
import API from "../services/api";

function AdminDashboard() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [departmentsRes, doctorsRes, patientsRes, appointmentsRes] =
        await Promise.all([
          API.get("/departments/"),
          API.get("/doctors/"),
          API.get("/patients/"),
          API.get("/appointments/"),
        ]);

      setDepartments(departmentsRes.data);
      setDoctors(doctorsRes.data);
      setPatients(patientsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (error) {
      console.error("Admin Dashboard Error:", error.response?.data || error.message);
      setMessage("Failed to load dashboard data.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-700">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-600">
          Manage hospital appointment system overview.
        </p>

        {message && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-8">
          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Departments</p>
            <h2 className="text-4xl font-bold text-blue-700 mt-2">
              {departments.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Doctors</p>
            <h2 className="text-4xl font-bold text-green-700 mt-2">
              {doctors.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Patients</p>
            <h2 className="text-4xl font-bold text-purple-700 mt-2">
              {patients.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Appointments</p>
            <h2 className="text-4xl font-bold text-orange-600 mt-2">
              {appointments.length}
            </h2>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold text-slate-800">
            Recent Appointments
          </h2>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="p-4 border">Patient</th>
                  <th className="p-4 border">Doctor</th>
                  <th className="p-4 border">Date</th>
                  <th className="p-4 border">Time</th>
                  <th className="p-4 border">Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="p-4 border">{appointment.patient_name}</td>
                    <td className="p-4 border">Dr. {appointment.doctor_name}</td>
                    <td className="p-4 border">{appointment.appointment_date}</td>
                    <td className="p-4 border">{appointment.appointment_time}</td>
                    <td className="p-4 border capitalize">{appointment.status}</td>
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

export default AdminDashboard;