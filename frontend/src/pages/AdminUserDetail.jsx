import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

function AdminUserDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDetail();
  }, [id]);

  const fetchUserDetail = async () => {
    try {
      const { data } = await adminAPI.getUserDetails(id);
      setData(data);
    } catch (error) {
      toast.error('Failed to fetch user details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;
  if (!data) return <div className="empty-state"><h4>User not found</h4></div>;

  const { user, earnings, claims, plan } = data;
  const totalEarnings = earnings.reduce((sum, e) => sum + e.totalEarnings, 0);
  const totalNetEarnings = earnings.reduce((sum, e) => sum + (e.netEarnings || e.totalEarnings), 0);
  const totalPremium = earnings.reduce((sum, e) => sum + (e.premiumDeducted || 0), 0);
  const totalHours = earnings.reduce((sum, e) => sum + e.workingHours, 0);
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED');
  const flaggedClaims = claims.filter((c) => c.fraudFlagged);
  const totalPayout = approvedClaims.reduce((sum, c) => sum + c.approvedAmount, 0);

  return (
    <div>
      <div className="page-header">
        <Link to="/admin/users" className="back-link">
          <i className="fa-solid fa-arrow-left"></i> Back to Users
        </Link>
        <h2>{user.name}</h2>
        <p>User details, earnings history, and claims</p>
      </div>

      {plan && (
        <div className="info-card">
          <div className="info-icon blue">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <div className="info-content">
            <h4>{plan.name} ({plan.tier})</h4>
            <p>INR {plan.weeklyPremium}/week &middot; {Math.round(plan.coveragePercentage * 100)}% coverage &middot; Max {plan.maxClaimsPerMonth} claims/month</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: 'var(--gray-500)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Premium Paid</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--danger)' }}>INR {(user.totalPremiumPaid || 0).toLocaleString()}</div>
          </div>
        </div>
      )}

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Platform</h3>
            <div className="card-icon blue"><i className="fa-solid fa-motorcycle"></i></div>
          </div>
          <div className="value" style={{ fontSize: '22px' }}>{user.platform}</div>
          <div className="subtitle">{user.email}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Earnings</h3>
            <div className="card-icon green"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">INR {totalEarnings.toLocaleString()}</div>
          <div className="subtitle">Net: INR {totalNetEarnings.toLocaleString()} &middot; Premium: INR {totalPremium.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Claims</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-file-lines"></i></div>
          </div>
          <div className="value">{claims.length}</div>
          <div className="subtitle">{flaggedClaims.length} flagged</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Payout</h3>
            <div className="card-icon green"><i className="fa-solid fa-circle-check"></i></div>
          </div>
          <div className="value">INR {totalPayout.toLocaleString()}</div>
          <div className="subtitle">{approvedClaims.length} approved claims</div>
        </div>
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
                  <th>Hours</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.weekStartDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td style={{ fontWeight: 600 }}>INR {e.totalEarnings.toLocaleString()}</td>
                    <td style={{ color: '#ef4444' }}>-INR {(e.premiumDeducted || 0).toLocaleString()}</td>
                    <td style={{ fontWeight: 600, color: '#10b981' }}>INR {(e.netEarnings || e.totalEarnings).toLocaleString()}</td>
                    <td>{e.workingHours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card"><div className="empty-state"><div className="empty-icon"><i className="fa-solid fa-wallet"></i></div><h4>No earnings recorded</h4></div></div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-file-lines" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Claims History</h3>
        </div>
        {claims.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Reason</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Fraud</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.reason}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.description}</td>
                    <td><span className={`badge ${c.status.toLowerCase().replace('_', '-')}`}>{c.status.replace('_', ' ')}</span></td>
                    <td style={{ fontWeight: 600 }}>{c.approvedAmount > 0 ? `INR ${c.approvedAmount.toLocaleString()}` : '-'}</td>
                    <td>
                      {c.fraudFlagged ? (
                        <span className="fraud-indicator" title={c.fraudReason}>
                          <i className="fa-solid fa-triangle-exclamation"></i> Flagged
                        </span>
                      ) : (
                        <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 600 }}>
                          <i className="fa-solid fa-circle-check"></i> Clear
                        </span>
                      )}
                    </td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card"><div className="empty-state"><div className="empty-icon"><i className="fa-solid fa-clipboard"></i></div><h4>No claims filed</h4></div></div>
        )}
      </div>
    </div>
  );
}

export default AdminUserDetail;
