import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import BookAppointment from "./pages/BookAppointment";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import Chatbot from "./pages/Chatbot";
import Register from "./pages/Register";
import Login from "./pages/Login";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorSchedule from "./pages/DoctorSchedule";
import PatientProfile from "./pages/PatientProfile";
import AdminManagement from "./pages/AdminManagement";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";

function App() {
  return (
    <BrowserRouter>
      <nav className="bg-white shadow px-8 py-4 flex gap-6">
        <Link to="/" className="font-semibold text-blue-700">Home</Link>
        <Link to="/book-appointment" className="font-semibold">Book Appointment</Link>
        <Link to="/admin" className="font-semibold">Admin</Link>
        <Link to="/doctor" className="font-semibold">Doctor</Link>
        <Link to="/chatbot" className="font-semibold">AI Chatbot</Link>
        <Link to="/register" className="font-semibold">Register</Link>
        <Link to="/login" className="font-semibold">Login</Link>
        <Link to="/patient-dashboard" className="font-semibold">Patient Dashboard</Link>
        <Link to="/doctor-schedule" className="font-semibold">Doctor Schedule</Link>
        <Link to="/patient-profile" className="font-semibold">Patient Profile</Link>
        <Link to="/admin-management" className="font-semibold">Admin Management</Link>
        <Link to="/analytics" className="font-semibold">Analytics</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/book-appointment" element={<BookAppointment />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/patient-dashboard" element={<PatientDashboard />} />
        <Route path="/doctor-schedule" element={<DoctorSchedule />} />
        <Route path="/patient-profile" element={<PatientProfile />} />
        <Route path="/admin-management" element={<AdminManagement />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;