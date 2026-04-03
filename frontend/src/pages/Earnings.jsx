import React, { useState, useEffect } from 'react';
import { earningsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function Earnings() {
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ weekStartDate: '', totalEarnings: '', workingHours: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      const { data } = await earningsAPI.getAll();
      setEarnings(data);
    } catch (error) {
      toast.error('Failed to fetch earnings');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.weekStartDate) newErrors.weekStartDate = 'Week start date is required';
    if (!formData.totalEarnings || Number(formData.totalEarnings) < 0) newErrors.totalEarnings = 'Valid earnings amount is required';
    if (!formData.workingHours || Number(formData.workingHours) < 0) newErrors.workingHours = 'Valid working hours is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await earningsAPI.add({
        weekStartDate: formData.weekStartDate,
        totalEarnings: Number(formData.totalEarnings),
        workingHours: Number(formData.workingHours),
      });
      toast.success('Earnings added successfully');
      setFormData({ weekStartDate: '', totalEarnings: '', workingHours: '' });
      setShowForm(false);
      fetchEarnings();
    } catch (error) {
      toast.error(error.response?.data || 'Failed to add earnings');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const chartData = [...earnings].reverse().map((e) => ({
    week: new Date(e.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    earnings: e.totalEarnings,
    net: e.netEarnings,
    premium: e.premiumDeducted,
  }));

  const totalEarnings = earnings.reduce((sum, e) => sum + e.totalEarnings, 0);
  const totalNetEarnings = earnings.reduce((sum, e) => sum + (e.netEarnings || e.totalEarnings), 0);
  const totalPremium = earnings.reduce((sum, e) => sum + (e.premiumDeducted || 0), 0);
  const totalHours = earnings.reduce((sum, e) => sum + e.workingHours, 0);
  const avgRate = totalHours > 0 ? Math.round(totalEarnings / totalHours) : 0;

  return (
    <div>
      <div className="page-header">
        <h2>Weekly Earnings</h2>
        <p>Track your weekly earnings and working hours</p>
      </div>

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Gross Earnings</h3>
            <div className="card-icon blue"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">₹{totalEarnings.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Net Earnings</h3>
            <div className="card-icon green"><i className="fa-solid fa-circle-check"></i></div>
          </div>
          <div className="value">₹{totalNetEarnings.toLocaleString()}</div>
          <div className="subtitle">After premium deduction</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Premium Paid</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-shield-halved"></i></div>
          </div>
          <div className="value">₹{totalPremium.toLocaleString()}</div>
          <div className="subtitle">Total insurance cost</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Weeks Tracked</h3>
            <div className="card-icon red"><i className="fa-solid fa-calendar"></i></div>
          </div>
          <div className="value">{earnings.length}</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-chart-bar" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Earnings Chart</h3>
        </div>
        {chartData.length > 0 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickFormatter={(value) => `₹${value}`} />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`₹${value}`, '']}
                />
                <Legend verticalAlign="top" height={36} />
                <Area type="monotone" dataKey="earnings" name="Gross Earnings" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEarnings)" />
                <Area type="monotone" dataKey="net" name="Net Earnings" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorNet)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-chart-pie"></i></div>
              <h4>No earnings data yet</h4>
              <p>Add your first weekly earnings entry below</p>
            </div>
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-plus" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Add Earnings</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? (
              <><i className="fa-solid fa-xmark"></i> Cancel</>
            ) : (
              <><i className="fa-solid fa-plus"></i> Add Earnings</>
            )}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Week Start Date <span className="required">*</span></label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.weekStartDate}
                    onChange={(e) => setFormData({ ...formData, weekStartDate: e.target.value })}
                  />
                  {errors.weekStartDate && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.weekStartDate}</div>}
                </div>
                <div className="form-group">
                  <label>Total Earnings (₹) <span className="required">*</span></label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g., 5000"
                    value={formData.totalEarnings}
                    onChange={(e) => setFormData({ ...formData, totalEarnings: e.target.value })}
                  />
                  {errors.totalEarnings && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.totalEarnings}</div>}
                </div>
              </div>
              <div className="form-group">
                <label>Total Working Hours <span className="required">*</span></label>
                <input
                  type="number"
                  step="0.5"
                  className="form-control"
                  placeholder="e.g., 40"
                  value={formData.workingHours}
                  onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                  style={{ maxWidth: '300px' }}
                />
                {errors.workingHours && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.workingHours}</div>}
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</>
                ) : (
                  <><i className="fa-solid fa-floppy-disk"></i> Save Earnings</>
                )}
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-clock-rotate-left" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Earnings History</h3>
        </div>
        {earnings.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Week Start</th>
                  <th>Gross Earnings</th>
                  <th>Premium</th>
                  <th>Net Earnings</th>
                  <th>Working Hours</th>
                  <th>Added On</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.weekStartDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td style={{ fontWeight: 600 }}>₹{e.totalEarnings.toLocaleString()}</td>
                    <td style={{ color: '#f43f5e' }}>-₹{(e.premiumDeducted || 0).toLocaleString()}</td>
                    <td style={{ fontWeight: 600, color: '#10b981' }}>₹{(e.netEarnings || e.totalEarnings).toLocaleString()}</td>
                    <td>{e.workingHours}h</td>
                    <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-file-pen"></i></div>
              <h4>No earnings recorded</h4>
              <p>Click "Add Earnings" to log your first week</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Earnings;
