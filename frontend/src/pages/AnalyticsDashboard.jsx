import { useEffect, useState } from "react";
import API from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await API.get("/analytics/");
      setAnalytics(response.data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to load analytics.");
    }
  };

  if (!analytics) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <p className="text-slate-600">Loading analytics...</p>
      </div>
    );
  }

  const statusData = [
    { name: "Confirmed", value: analytics.confirmed_appointments },
    { name: "Completed", value: analytics.completed_appointments },
    { name: "Cancelled", value: analytics.cancelled_appointments },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-700">
          AI Analytics Dashboard
        </h1>

        <p className="mt-2 text-slate-600">
          Hospital appointment performance and AI-driven insights.
        </p>

        {message && (
          <div className="mt-5 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-8">
          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Total Appointments</p>
            <h2 className="text-4xl font-bold text-blue-700 mt-2">
              {analytics.total_appointments}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Patients</p>
            <h2 className="text-4xl font-bold text-green-700 mt-2">
              {analytics.total_patients}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Doctors</p>
            <h2 className="text-4xl font-bold text-purple-700 mt-2">
              {analytics.total_doctors}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-slate-500">Departments</p>
            <h2 className="text-4xl font-bold text-orange-600 mt-2">
              {analytics.total_departments}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-5">
              Department-wise Appointments
            </h2>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.department_data}>
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="appointments" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-5">
              Appointment Status
            </h2>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-5">
            Doctor-wise Appointments
          </h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.doctor_data}>
                <XAxis dataKey="doctor" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="appointments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-blue-800">
            AI Insights
          </h2>

          <ul className="mt-4 space-y-2 text-blue-700">
            <li>Total appointments: {analytics.total_appointments}</li>
            <li>Completed appointments: {analytics.completed_appointments}</li>
            <li>Cancelled appointments: {analytics.cancelled_appointments}</li>
            <li>
              AI Note: Departments with higher appointments may need more doctor availability slots.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;