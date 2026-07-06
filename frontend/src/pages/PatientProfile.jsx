import { useState } from "react";
import API from "../services/api";

function PatientProfile() {
  const [phone, setPhone] = useState(localStorage.getItem("patientPhone") || "");
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  const loadProfile = async () => {
    if (!phone) {
      setMessage("Please enter phone number.");
      return;
    }

    try {
      localStorage.setItem("patientPhone", phone);
      const response = await API.get(`/patient-profile/?phone=${phone}`);
      setProfile(response.data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Patient profile not found.");
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const updateProfile = async () => {
    try {
      await API.put(`/patient-profile/?phone=${phone}`, profile);
      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Failed to update profile.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow p-8">
        <h1 className="text-3xl font-bold text-blue-700">
          Patient Profile
        </h1>

        <p className="mt-2 text-slate-600">
          Manage personal details and medical history.
        </p>

        <div className="mt-6 flex gap-3">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="flex-1 border rounded-xl px-4 py-3"
          />

          <button
            onClick={loadProfile}
            className="bg-blue-700 text-white px-6 rounded-xl font-bold"
          >
            Load Profile
          </button>
        </div>

        {message && (
          <div className="mt-5 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-xl">
            {message}
          </div>
        )}

        {profile && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              name="name"
              value={profile.name || ""}
              onChange={handleChange}
              placeholder="Full Name"
              className="border rounded-xl px-4 py-3"
            />

            <input
              name="email"
              value={profile.email || ""}
              onChange={handleChange}
              placeholder="Email"
              className="border rounded-xl px-4 py-3"
            />

            <input
              name="age"
              value={profile.age || ""}
              onChange={handleChange}
              placeholder="Age"
              type="number"
              className="border rounded-xl px-4 py-3"
            />

            <select
              name="gender"
              value={profile.gender || ""}
              onChange={handleChange}
              className="border rounded-xl px-4 py-3"
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <input
              name="date_of_birth"
              value={profile.date_of_birth || ""}
              onChange={handleChange}
              type="date"
              className="border rounded-xl px-4 py-3"
            />

            <select
              name="blood_group"
              value={profile.blood_group || ""}
              onChange={handleChange}
              className="border rounded-xl px-4 py-3"
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>

            <input
              name="emergency_contact"
              value={profile.emergency_contact || ""}
              onChange={handleChange}
              placeholder="Emergency Contact"
              className="border rounded-xl px-4 py-3"
            />

            <textarea
              name="address"
              value={profile.address || ""}
              onChange={handleChange}
              placeholder="Address"
              rows="3"
              className="border rounded-xl px-4 py-3"
            />

            <textarea
              name="allergies"
              value={profile.allergies || ""}
              onChange={handleChange}
              placeholder="Allergies"
              rows="3"
              className="border rounded-xl px-4 py-3"
            />

            <textarea
              name="medical_history"
              value={profile.medical_history || ""}
              onChange={handleChange}
              placeholder="Medical History"
              rows="3"
              className="border rounded-xl px-4 py-3"
            />

            <button
              onClick={updateProfile}
              className="md:col-span-2 bg-green-700 text-white py-3 rounded-xl font-bold"
            >
              Update Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientProfile;