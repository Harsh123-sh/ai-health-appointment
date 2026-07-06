import { useState } from "react";
import API from "../services/api";

function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await API.post("/auth/register/", form);
      setMessage("Registration successful. Please login.");
      setForm({ username: "", email: "", password: "" });
    } catch (error) {
      setMessage(JSON.stringify(error.response?.data || "Registration failed."));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-700">Patient Register</h1>

        {message && <p className="mt-4 text-blue-700">{message}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input name="username" value={form.username} onChange={handleChange} placeholder="Username" className="w-full border rounded-xl px-4 py-3" />
          <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border rounded-xl px-4 py-3" />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full border rounded-xl px-4 py-3" />

          <button className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl">
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;