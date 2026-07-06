import { useEffect, useState } from "react";
import API from "../services/api";

function AdminManagement() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [depRes, docRes, patRes, appRes] = await Promise.all([
      API.get("/departments/"),
      API.get("/doctors/"),
      API.get("/patients/"),
      API.get("/appointments/"),
    ]);

    setDepartments(depRes.data);
    setDoctors(docRes.data);
    setPatients(patRes.data);
    setAppointments(appRes.data);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow p-8">
        <h1 className="text-3xl font-bold text-blue-700">
          Hospital Admin Management
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-8">
          <div className="bg-blue-50 p-6 rounded-2xl">
            <p>Departments</p>
            <h2 className="text-4xl font-bold">{departments.length}</h2>
          </div>
          <div className="bg-green-50 p-6 rounded-2xl">
            <p>Doctors</p>
            <h2 className="text-4xl font-bold">{doctors.length}</h2>
          </div>
          <div className="bg-purple-50 p-6 rounded-2xl">
            <p>Patients</p>
            <h2 className="text-4xl font-bold">{patients.length}</h2>
          </div>
          <div className="bg-orange-50 p-6 rounded-2xl">
            <p>Appointments</p>
            <h2 className="text-4xl font-bold">{appointments.length}</h2>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold">Recent Appointments</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-4 border">Patient</th>
                  <th className="p-4 border">Doctor</th>
                  <th className="p-4 border">Date</th>
                  <th className="p-4 border">Time</th>
                  <th className="p-4 border">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td className="p-4 border">{a.patient_name}</td>
                    <td className="p-4 border">Dr. {a.doctor_name}</td>
                    <td className="p-4 border">{a.appointment_date}</td>
                    <td className="p-4 border">{a.appointment_time}</td>
                    <td className="p-4 border capitalize">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminManagement;