import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI, earningsAPI, claimsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function UserDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [earnings, setEarnings] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, earningsRes, claimsRes] = await Promise.all([
        userAPI.getProfile(),
        earningsAPI.getAll(),
        claimsAPI.getAll(),
      ]);
      setProfile(profileRes.data);
      setEarnings(earningsRes.data);
      setClaims(claimsRes.data);
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const chartData = earnings.slice(0, 8).reverse().map((e) => ({
    week: new Date(e.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    earnings: e.totalEarnings,
    net: e.netEarnings,
    premium: e.premiumDeducted,
  }));

  const pendingClaims = claims.filter((c) => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length;
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED').length;
  const hasPlan = profile?.planId;

  return (
    <div>
      <div className="page-header">
        <h2>Welcome back, {profile?.name || user?.name}</h2>
        <p>Here's an overview of your insurance account</p>
      </div>

      {!hasPlan && (
        <div className="alert-warning">
          <span className="alert-icon"><i className="fa-solid fa-triangle-exclamation"></i></span>
          <div className="alert-content">
            <h4>No Insurance Plan Selected</h4>
            <p>Enroll in an insurance plan to be eligible for claims.</p>
          </div>
          <Link to="/insurance" className="btn btn-primary btn-sm">Choose Plan</Link>
        </div>
      )}

      {hasPlan && (
        <div className="info-card">
          <div className="info-icon blue">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <div className="info-content">
            <h4>{profile.planName} ({profile.planTier})</h4>
            <p>INR {profile.weeklyPremium}/week &middot; {Math.round(profile.coveragePercentage * 100)}% coverage &middot; Premium paid: INR {(profile.totalPremiumPaid || 0).toLocaleString()}</p>
          </div>
          <Link to="/insurance" className="btn btn-secondary btn-sm">View Plans</Link>
        </div>
      )}

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Total Earnings</h3>
            <div className="card-icon blue"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">INR {(profile?.totalEarnings || 0).toLocaleString()}</div>
          <div className="subtitle">Net: INR {(profile?.totalNetEarnings || 0).toLocaleString()} after premium</div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Total Claims Payout</h3>
            <div className="card-icon green"><i className="fa-solid fa-circle-check"></i></div>
          </div>
          <div className="value">INR {(profile?.totalApprovedClaims || 0).toLocaleString()}</div>
          <div className="subtitle">Approved claim amount</div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Pending Claims</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-clock"></i></div>
          </div>
          <div className="value">{pendingClaims}</div>
          <div className="subtitle">Awaiting review</div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Platform</h3>
            <div className="card-icon red"><i className="fa-solid fa-motorcycle"></i></div>
          </div>
          <div className="value" style={{ fontSize: '22px' }}>{profile?.platform || user?.platform}</div>
          <div className="subtitle">Delivery partner</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-chart-bar" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Earnings Overview</h3>
          <Link to="/earnings" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {chartData.length > 0 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  formatter={(value, name) => [
                    `INR ${value}`,
                    name === 'earnings' ? 'Gross' : name === 'net' ? 'Net' : 'Premium'
                  ]}
                />
                <Bar dataKey="earnings" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Gross" />
                <Bar dataKey="net" fill="#10b981" radius={[4, 4, 0, 0]} name="Net" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-chart-pie"></i></div>
              <h4>No earnings data yet</h4>
              <p>Start by adding your weekly earnings</p>
              <Link to="/earnings" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>Add Earnings</Link>
            </div>
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-file-lines" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Recent Claims</h3>
          <Link to="/claims" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {claims.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Reason</th>
                  <th>Week</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {claims.slice(0, 5).map((claim) => (
                  <tr key={claim.id}>
                    <td style={{ fontWeight: 500 }}>{claim.reason}</td>
                    <td>{claim.weekReference}</td>
                    <td><span className={`badge ${claim.status.toLowerCase().replace(' ', '-')}`}>{claim.status.replace('_', ' ')}</span></td>
                    <td style={{ fontWeight: 600 }}>{claim.approvedAmount > 0 ? `INR ${claim.approvedAmount.toLocaleString()}` : '-'}</td>
                    <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-clipboard"></i></div>
              <h4>No claims yet</h4>
              <p>File a claim when you need coverage</p>
              <Link to="/claims" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>File Claim</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
