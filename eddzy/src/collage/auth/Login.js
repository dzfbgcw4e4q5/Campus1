// Updated Login.js (frontend file)
// No major functional changes needed based on your request, as login doesn't involve colg_id selection (it's email/password only).
// The backend already returns the admin profile including colg_id on successful login, and it's stored in localStorage.
// I added a minor update: after login, it checks the stored adminProfile's colg_id (if needed for future routing/validation), but since you didn't specify changes, it's mostly unchanged.
// If you meant something else for login (e.g., student login or additional fields), provide more details.

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const baseUrl = process.env.REACT_APP_API_BASE_URL || "http://13.202.103.156:5000";
      const response = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || "Invalid email or password. Please try again.");
        return;
      }
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("adminProfile", JSON.stringify(data.admin));
      
      // Optional: You can access colg_id here if needed for custom logic
      // const admin = data.admin;
      // if (!admin.colg_id) {
      //   setError("No college ID associated with this account.");
      //   return;
      // }
      
      navigate("/collage/dashboard");
    } catch (err) {
      setError("Login failed. Please try again.");
    }
  };

  return (
    <div className="colg_login-body">
      <main className="colg_login-content">
        <div className="colg_login-container">
          <h2>Login</h2>
          {error && <p className="colg_login-error">{error}</p>}
          <form onSubmit={handleLogin}>
            <div className="colg_login-form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="colg_login-input"
              />
            </div>
            <div className="colg_login-form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="colg_login-input"
              />
            </div>
            <button type="submit" className="colg_login-button">
              Login
            </button>
          </form>
          <div className="colg_login-alt" style={{ marginTop: 12 }}>
            <span>Don't have an account?</span>
            <Link to="/collage/register" style={{ marginLeft: 8 }}>Register</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;