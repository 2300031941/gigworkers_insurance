import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', platform: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const platforms = ['Zomato', 'Swiggy', 'Blinkit', 'Zepto', 'Other'];

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (!formData.platform) newErrors.platform = 'Please select a platform';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { data } = await authAPI.register(formData);
      login(data.token, { id: data.userId, name: data.name, email: data.email, role: data.role, platform: data.platform });
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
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
        <h2>Create Account</h2>
        <p className="subtitle">Join the gig worker insurance platform</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><i className="fa-solid fa-user" style={{ marginRight: 6, fontSize: 12 }}></i> Full Name <span className="required">*</span></label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {errors.name && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.name}</div>}
          </div>

          <div className="form-group">
            <label><i className="fa-solid fa-envelope" style={{ marginRight: 6, fontSize: 12 }}></i> Email <span className="required">*</span></label>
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
            <label><i className="fa-solid fa-lock" style={{ marginRight: 6, fontSize: 12 }}></i> Password <span className="required">*</span></label>
            <input
              type="password"
              className="form-control"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            {errors.password && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.password}</div>}
          </div>

          <div className="form-group">
            <label><i className="fa-solid fa-truck-fast" style={{ marginRight: 6, fontSize: 12 }}></i> Delivery Platform <span className="required">*</span></label>
            <select
              className="form-control"
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
            >
              <option value="">Select your platform</option>
              {platforms.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {errors.platform && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.platform}</div>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }} disabled={loading}>
            {loading ? (
              <><i className="fa-solid fa-spinner fa-spin"></i> Creating Account...</>
            ) : (
              <><i className="fa-solid fa-user-plus"></i> Create Account</>
            )}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
