import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';

function AdminClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const { data } = await adminAPI.getClaims();
      setClaims(data);
    } catch (error) {
      toast.error('Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (claimId) => {
    setProcessing(claimId);
    try {
      const { data } = await adminAPI.approveClaim(claimId);
      toast.success(`Claim approved! Payout: INR ${data.approvedAmount.toLocaleString()}`);
      fetchClaims();
    } catch (error) {
      toast.error(error.response?.data || 'Failed to approve claim');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (claimId) => {
    setProcessing(claimId);
    try {
      await adminAPI.rejectClaim(claimId);
      toast.success('Claim rejected');
      fetchClaims();
    } catch (error) {
      toast.error(error.response?.data || 'Failed to reject claim');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const filters = [
    { label: 'All', value: 'ALL', icon: 'fa-solid fa-border-all' },
    { label: 'Pending', value: 'PENDING', icon: 'fa-solid fa-clock' },
    { label: 'Under Review', value: 'UNDER_REVIEW', icon: 'fa-solid fa-magnifying-glass' },
    { label: 'Approved', value: 'APPROVED', icon: 'fa-solid fa-circle-check' },
    { label: 'Rejected', value: 'REJECTED', icon: 'fa-solid fa-circle-xmark' },
    { label: 'Flagged', value: 'FLAGGED', icon: 'fa-solid fa-triangle-exclamation' },
  ];

  const filteredClaims = claims.filter((c) => {
    if (filter === 'ALL') return true;
    if (filter === 'FLAGGED') return c.fraudFlagged;
    return c.status === filter;
  });

  const pendingCount = claims.filter((c) => c.status === 'PENDING').length;
  const underReviewCount = claims.filter((c) => c.status === 'UNDER_REVIEW').length;
  const flaggedCount = claims.filter((c) => c.fraudFlagged).length;

  return (
    <div>
      <div className="page-header">
        <h2>Claims Management</h2>
        <p>Review, approve, or reject insurance claims</p>
      </div>

      <div className="cards-grid">
        <div className="card">
          <div className="card-header">
            <h3>Total Claims</h3>
            <div className="card-icon blue"><i className="fa-solid fa-file-lines"></i></div>
          </div>
          <div className="value">{claims.length}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Pending</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-clock"></i></div>
          </div>
          <div className="value">{pendingCount}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Under Review</h3>
            <div className="card-icon blue"><i className="fa-solid fa-magnifying-glass"></i></div>
          </div>
          <div className="value">{underReviewCount}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Flagged</h3>
            <div className="card-icon red"><i className="fa-solid fa-bell"></i></div>
          </div>
          <div className="value">{flaggedCount}</div>
        </div>
      </div>

      <div className="section">
        <div className="filter-bar">
          {filters.map((f) => (
            <button
              key={f.value}
              className={`filter-btn ${filter === f.value ? 'active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              <i className={f.icon} style={{ marginRight: 4 }}></i> {f.label}
            </button>
          ))}
        </div>

        {filteredClaims.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Reason</th>
                  <th>Description</th>
                  <th>Week</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Fraud</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.map((claim) => (
                  <tr key={claim.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{claim.userId?.substring(0, 8)}...</td>
                    <td style={{ fontWeight: 600 }}>{claim.reason}</td>
                    <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {claim.description || '-'}
                    </td>
                    <td>{claim.weekReference ? new Date(claim.weekReference).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '-'}</td>
                    <td>
                      <span className={`badge ${claim.status.toLowerCase().replace('_', '-')}`}>
                        {claim.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {claim.approvedAmount > 0 ? `INR ${claim.approvedAmount.toLocaleString()}` : '-'}
                    </td>
                    <td>
                      {claim.fraudFlagged ? (
                        <span className="fraud-indicator" title={claim.fraudReason}>
                          <i className="fa-solid fa-triangle-exclamation"></i> Flagged
                        </span>
                      ) : (
                        <span style={{ color: '#10b981', fontSize: '12px', fontWeight: 600 }}>
                          <i className="fa-solid fa-circle-check"></i> Clear
                        </span>
                      )}
                    </td>
                    <td>{new Date(claim.createdAt).toLocaleDateString()}</td>
                    <td>
                      {(claim.status === 'PENDING' || claim.status === 'UNDER_REVIEW') && (
                        <div className="actions-cell">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleApprove(claim.id)}
                            disabled={processing === claim.id}
                          >
                            {processing === claim.id ? (
                              <i className="fa-solid fa-spinner fa-spin"></i>
                            ) : (
                              <><i className="fa-solid fa-check"></i> Approve</>
                            )}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleReject(claim.id)}
                            disabled={processing === claim.id}
                          >
                            {processing === claim.id ? (
                              <i className="fa-solid fa-spinner fa-spin"></i>
                            ) : (
                              <><i className="fa-solid fa-xmark"></i> Reject</>
                            )}
                          </button>
                        </div>
                      )}
                      {(claim.status === 'APPROVED' || claim.status === 'REJECTED') && (
                        <span style={{ color: '#9ca3af', fontSize: '12px', fontWeight: 500 }}>
                          <i className="fa-solid fa-circle-check"></i> Processed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-clipboard"></i></div>
              <h4>No claims found</h4>
              <p>{filter !== 'ALL' ? 'No claims match the selected filter' : 'No claims have been submitted yet'}</p>
            </div>
          </div>
        )}
      </div>

      {filteredClaims.some((c) => c.fraudFlagged && c.fraudReason) && (
        <div className="section">
          <div className="section-header">
            <h3><i className="fa-solid fa-magnifying-glass-chart" style={{ marginRight: 8, color: 'var(--danger)' }}></i>Fraud Detection Details</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>User ID</th>
                  <th>Status</th>
                  <th>Fraud Reason</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.filter((c) => c.fraudFlagged && c.fraudReason).map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{c.id?.substring(0, 8)}...</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{c.userId?.substring(0, 8)}...</td>
                    <td><span className={`badge ${c.status.toLowerCase().replace('_', '-')}`}>{c.status.replace('_', ' ')}</span></td>
                    <td style={{ color: '#ef4444', fontSize: '13px', fontWeight: 500 }}>
                      <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: 6 }}></i>
                      {c.fraudReason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminClaims;
