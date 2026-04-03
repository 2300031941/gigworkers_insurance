import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

function Login() {
  const [role, setRole] = useState('USER');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { data } = await authAPI.login({ ...formData, role });
      login(data.token, { id: data.userId, name: data.name, email: data.email, role: data.role, platform: data.platform });
      toast.success('Login successful!');
      navigate(data.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <button className="theme-toggle" style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)', color: '#fff' }} onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
        {theme === 'light' ? <i className="fa-solid fa-moon"></i> : <i className="fa-solid fa-sun"></i>}
      </button>
      
      <div className="auth-card">
        <div className="logo">
          <h1>
            <span className="logo-badge">
              <i className="fa-solid fa-shield-halved"></i>
            </span>
            GigShield
          </h1>
        </div>
        <h2>Welcome Back</h2>
        <p className="subtitle">Sign in to your account to continue</p>

        <div className="role-selector">
          <button
            type="button"
            className={`role-btn ${role === 'USER' ? 'active' : ''}`}
            onClick={() => setRole('USER')}
          >
            <div className="role-icon"><i className="fa-solid fa-motorcycle"></i></div>
            <div className="role-label">Gig Worker</div>
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'ADMIN' ? 'active' : ''}`}
            onClick={() => setRole('ADMIN')}
          >
            <div className="role-icon"><i className="fa-solid fa-gear"></i></div>
            <div className="role-label">Admin</div>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><i className="fa-solid fa-envelope" style={{ marginRight: 6, fontSize: 12 }}></i> Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {errors.email && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.email}</div>}
          </div>

          <div className="form-group">
            <label><i className="fa-solid fa-lock" style={{ marginRight: 6, fontSize: 12 }}></i> Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            {errors.password && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.password}</div>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }} disabled={loading}>
            {loading ? (
              <><i className="fa-solid fa-spinner fa-spin"></i> Signing in...</>
            ) : (
              <><i className="fa-solid fa-arrow-right-to-bracket"></i> Sign In</>
            )}
          </button>
        </form>

        {role === 'USER' && (
          <div className="auth-footer">
            Don't have an account? <Link to="/register">Create one</Link>
          </div>
        )}
        {role === 'ADMIN' && (
          <div className="auth-footer" style={{ fontSize: '12px', color: '#9ca3af' }}>
            <i className="fa-solid fa-circle-info" style={{ marginRight: 4 }}></i>
            Admin: admin@giginsurance.com / admin123
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;
