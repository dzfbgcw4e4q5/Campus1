import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css"; // Fixed import name
import { BASE_URL } from "../../config";
import { FaLock, FaUser, FaKey, FaFacebookF, FaTwitter, FaGoogle } from "react-icons/fa";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const particlesRef = useRef(null);

  // In your Login.js component, add this useEffect to check initial auth state
useEffect(() => {
  const checkInitialAuth = async () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
      try {
        const response = await fetch(`${BASE_URL}/api/auth/admin/check-session`, {
          method: 'GET',
          credentials: 'include',
        });
        
        if (!response.ok) {
          // Session is invalid, clear localStorage
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('adminProfile');
        } else {
          const sessionData = await response.json();
          if (!sessionData.active) {
            // Session is inactive, clear localStorage
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('adminProfile');
          }
        }
      } catch (err) {
        console.error('Initial auth check error:', err);
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('adminProfile');
      }
    }
  };
  
  checkInitialAuth();
}, []);
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      const baseUrl = BASE_URL;
      const response = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data?.error || "Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }
      
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("adminProfile", JSON.stringify(data.admin));
      
      navigate("/college/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  };

  // Create floating particles
  useEffect(() => {
    const createParticles = () => {
      if (!particlesRef.current) return;
      
      const particlesContainer = particlesRef.current;
      const particleCount = 50;
      
      for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 20 + 5;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        const delay = Math.random() * 15;
        const duration = Math.random() * 10 + 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${posX}vw`;
        particle.style.top = `${posY}vh`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        const colors = ['rgba(149, 102, 224, 0.5)', 'rgba(79, 172, 254, 0.5)', 'rgba(255, 138, 0, 0.5)'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        particlesContainer.appendChild(particle);
      }
    };
    
    createParticles();
    
    return () => {
      if (particlesRef.current) {
        particlesRef.current.innerHTML = '';
      }
    };
  }, []);

  return (
    <div className="new-login-page">
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>
      
      <div className="particles" ref={particlesRef}></div>
      
      <div className="container">
        <div className="login-card">
          <div className="logo">
            <div className="icon"><FaLock /></div>
            <h1>Welcome Back</h1>
            <p>Sign in to continue your journey</p>
          </div>
          
          <form onSubmit={handleLogin}>
            {error && <p className="error-message">{error}</p>}
            
            <div className="input-group">
              <input 
                type="text" 
                className="input-field" 
                placeholder="Username or Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="off"
              />
              <i className="input-icon"><FaUser /></i>
            </div>
            
            <div className="input-group">
              <input 
                type="password" 
                className="input-field" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <i className="input-icon"><FaKey /></i>
            </div>
            
            <div className="remember-forgot">
              <div className="remember">
                <input type="checkbox" id="remember" />
                <label htmlFor="remember">Remember me</label>
              </div>
              <a href="#" className="forgot">Forgot Password?</a>
            </div>
            
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <span><i className="fas fa-spinner fa-spin"></i> Authenticating...</span> : "Login Now"}
            </button>
            
            <div className="social-login">
              <div className="social-text">Or login with</div>
              <div className="social-icons">
                <a href="#" className="social-icon"><FaFacebookF /></a>
                <a href="#" className="social-icon"><FaTwitter /></a>
                <a href="#" className="social-icon"><FaGoogle /></a>
              </div>
            </div>
            
            <div className="signup-link">
              Don't have an account? <Link to="/college/register">Sign Up Now</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;