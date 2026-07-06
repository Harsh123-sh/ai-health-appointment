import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await API.post("/auth/login/", form);

      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);
      localStorage.setItem("username", form.username);

      navigate("/patient-dashboard");
    } catch (error) {
      setMessage("Invalid username or password.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-700">Patient Login</h1>

        {message && <p className="mt-4 text-red-600">{message}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input name="username" value={form.username} onChange={handleChange} placeholder="Username" className="w-full border rounded-xl px-4 py-3" />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full border rounded-xl px-4 py-3" />

          <button className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;