import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [profileFile, setProfileFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // If already authenticated, go straight to dashboard
    if (localStorage.getItem('adminToken')) {
      navigate('/superadmin/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://13.202.103.156:5000/api/auth/superadmin/login', { email, password });
      const { token, admin } = res.data;
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUsername', admin?.username || 'Admin');
      localStorage.setItem('adminImageUrl', admin?.image_url || '');
      window.dispatchEvent(new Event('adminLoginStateChange'));
      navigate('/superadmin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!username || !email || !password) {
      setError('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append('username', username);
      form.append('email', email);
      form.append('password', password);
      if (profileFile) form.append('profile', profileFile);

      await axios.post('http://13.202.103.156:5000/api/auth/superadmin/register', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Auto-login after successful registration
      const res = await axios.post('http://13.202.103.156:5000/api/auth/superadmin/login', { email, password });
      const { token, admin } = res.data;
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUsername', admin?.username || 'Admin');
      localStorage.setItem('adminImageUrl', admin?.image_url || '');
      window.dispatchEvent(new Event('adminLoginStateChange'));
      navigate('/superadmin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box" style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="login-title" style={{ marginBottom: 0 }}>Super Admin</h2>
          <div>
            <button
              className={`login-button ${mode === 'login' ? 'active' : ''}`}
              style={{ marginRight: 8 }}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Login
            </button>
            <button
              className={`login-button ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Register
            </button>
          </div>
        </div>

        {mode === 'login' ? (
          <form className="login-form" onSubmit={handleLogin} style={{ marginTop: 20 }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
            {error && <p className="error-message">{error}</p>}
          </form>
        ) : (
          <form className="login-form" onSubmit={handleRegister} style={{ marginTop: 20 }}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="login-input"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
            <div style={{ textAlign: 'left', margin: '8px 0', fontSize: 14 }}>
              Profile Photo (optional)
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
              className="login-input"
            />
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
            {error && <p className="error-message">{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;