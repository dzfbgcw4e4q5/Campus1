import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  // Admin registration (admin table): name, email, phone_no, colg_id, profile_photo, password
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [colgId, setColgId] = useState("");
  const [profileFile, setProfileFile] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [colgOptions, setColgOptions] = useState([]);
  const [colgOptionsLoading, setColgOptionsLoading] = useState(false);

  const validate = () => {
    const nameVal = name.trim();
    const emailVal = email.trim().toLowerCase();
    const phoneVal = phoneNo.trim();
    const colgVal = colgId ? String(colgId).trim() : "";

    if (!nameVal) return "Name is required";
    if (nameVal.length > 150) return "Name must be 150 characters or fewer";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) return "Enter a valid email";
    if (emailVal.length > 255) return "Email must be 255 characters or fewer";

    if (!colgVal) return "College ID is required";
    // ID comes from dropdown; length check not needed, but keep a safe cap
    if (colgVal.length > 50) return "College ID must be 50 characters or fewer";

    if (phoneVal && phoneVal.length > 20) return "Phone must be 20 characters or fewer";

    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
    if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
    if (!/[0-9]/.test(password)) return "Password must contain a number";
    if (password.length > 255) return "Password must be 255 characters or fewer";
    if (password !== confirmPassword) return "Passwords do not match";

    // Optional: restrict image types
    if (profileFile && !/^image\//.test(profileFile.type)) return "Profile photo must be an image";
    if (profileFile && profileFile.size > 3 * 1024 * 1024) return "Profile photo must be <= 3MB";

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim().toLowerCase());
      if (phoneNo.trim()) formData.append('phone_no', phoneNo.trim());
      formData.append('colg_id', String(colgId).trim());
      formData.append('password', password);
      if (profileFile) formData.append('profile_photo', profileFile);

      const response = await fetch(`${baseUrl}/api/auth/admin/register`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Registration failed. Please try again.');
        return;
      }

      // Persist login state and admin profile returned by API
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('adminProfile', JSON.stringify(data.admin));

      navigate('/collage/dashboard');
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchColgOptions = async () => {
      try {
        setColgOptionsLoading(true);
        const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
        // Fetch minimal fields needed to build the dropdown
        const res = await fetch(`${baseUrl}/api/programs`);
        if (!res.ok) throw new Error('Failed to load programs');
        const programs = await res.json();
        // Create unique list by colg_id, prefer first occurrence
        const byId = new Map();
        for (const p of programs) {
          if (!p.colg_id) continue; // skip null
          if (!byId.has(p.colg_id)) byId.set(p.colg_id, p);
        }
        const opts = Array.from(byId.values()).map(p => ({
          colg_id: p.colg_id,
          university_name: p.university_name,
          course_name: p.course_name,
        }));
        setColgOptions(opts);
      } catch (err) {
        console.error(err);
        setError('Failed to load colleges from programs');
      } finally {
        setColgOptionsLoading(false);
      }
    };
    fetchColgOptions();
  }, []);

  return (
    <div className="register-root">
      <main className="register-content">
        <div className="register-container">
          <h2>Create Admin Account</h2>
          {error && <p className="error-message">{error}</p>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="filter-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="filter-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone_no">Phone</label>
              <input
                id="phone_no"
                type="text"
                placeholder="Enter phone"
                value={phoneNo}
                onChange={(e) => setPhoneNo(e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="colg_id">College (from Programs)</label>
              <select
                id="colg_id"
                value={colgId}
                onChange={(e) => setColgId(e.target.value)}
                required
                className="filter-input"
              >
                <option value="">{colgOptionsLoading ? "Loading..." : "Select College"}</option>
                {colgOptions.map((opt) => (
                  <option key={opt.colg_id} value={opt.colg_id}>
                    {opt.university_name} {opt.course_name ? `- ${opt.course_name}` : ""} (ID: {opt.colg_id})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="profile_photo">Profile Photo</label>
              <input
                id="profile_photo"
                type="file"
                accept="image/*"
                onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
                className="filter-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="filter-input"
                autoComplete="new-password"
              />
              <small className="hint">Min 8 chars, include upper, lower, and number.</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="filter-input"
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? "Creating..." : "Register"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Register;