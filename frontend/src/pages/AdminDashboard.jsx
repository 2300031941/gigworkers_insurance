import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, claimsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getClaims(),
      ]);
      setUsers(usersRes.data);
      setClaims(claimsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const totalEarnings = users.reduce((sum, u) => sum + u.totalEarnings, 0);
  const pendingClaims = claims.filter((c) => c.status === 'PENDING' || c.status === 'UNDER_REVIEW');
  const flaggedClaims = claims.filter((c) => c.fraudFlagged);
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED');
  const totalPayout = approvedClaims.reduce((sum, c) => sum + c.approvedAmount, 0);

  return (
    <div>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <p>Overview of the GigShield insurance platform</p>
      </div>

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Total Users</h3>
            <div className="card-icon blue"><i className="fa-solid fa-users"></i></div>
          </div>
          <div className="value">{users.length}</div>
          <div className="subtitle">Registered gig workers</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Earnings</h3>
            <div className="card-icon green"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">INR {totalEarnings.toLocaleString()}</div>
          <div className="subtitle">Combined user earnings</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Pending Claims</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-clock"></i></div>
          </div>
          <div className="value">{pendingClaims.length}</div>
          <div className="subtitle">Awaiting review</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Flagged Claims</h3>
            <div className="card-icon red"><i className="fa-solid fa-bell"></i></div>
          </div>
          <div className="value">{flaggedClaims.length}</div>
          <div className="subtitle">Fraud detection alerts</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-clipboard-check" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Pending & Flagged Claims</h3>
          <Link to="/admin/claims" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {pendingClaims.length > 0 || flaggedClaims.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Reason</th>
                  <th>Week</th>
                  <th>Status</th>
                  <th>Fraud</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {[...pendingClaims, ...flaggedClaims.filter(c => !pendingClaims.find(p => p.id === c.id))].slice(0, 10).map((claim) => (
                  <tr key={claim.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{claim.userId?.substring(0, 8)}...</td>
                    <td style={{ fontWeight: 500 }}>{claim.reason}</td>
                    <td>{claim.weekReference ? new Date(claim.weekReference).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '-'}</td>
                    <td><span className={`badge ${claim.status.toLowerCase().replace('_', '-')}`}>{claim.status.replace('_', ' ')}</span></td>
                    <td>
                      {claim.fraudFlagged ? (
                        <span className="fraud-indicator"><i className="fa-solid fa-triangle-exclamation"></i> Flagged</span>
                      ) : (
                        <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 600 }}><i className="fa-solid fa-circle-check"></i> Clear</span>
                      )}
                    </td>
                    <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-circle-check"></i></div>
              <h4>All clear!</h4>
              <p>No pending or flagged claims to review</p>
            </div>
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-users" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Recent Users</h3>
          <Link to="/admin/users" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {users.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Platform</th>
                  <th>Plan</th>
                  <th>Total Earnings</th>
                  <th>Total Claims</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 5).map((u) => (
                  <tr key={u.id}>
                    <td>
                      <Link to={`/admin/users/${u.id}`} style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 600 }}>
                        {u.name}
                      </Link>
                    </td>
                    <td>{u.platform}</td>
                    <td>{u.planName ? <span className="badge approved">{u.planName}</span> : <span style={{ color: '#9ca3af', fontSize: '12px' }}>None</span>}</td>
                    <td style={{ fontWeight: 600 }}>INR {u.totalEarnings.toLocaleString()}</td>
                    <td>{u.totalClaims}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-users"></i></div>
              <h4>No users yet</h4>
              <p>Users will appear here once they register</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
