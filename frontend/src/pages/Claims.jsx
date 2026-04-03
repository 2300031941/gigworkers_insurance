import React, { useState, useEffect } from 'react';
import { claimsAPI, earningsAPI } from '../services/api';
import toast from 'react-hot-toast';

function Claims() {
  const [claims, setClaims] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ reason: '', description: '', weekReference: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const reasons = ['Heavy Rain', 'Low Orders', 'Vehicle Breakdown', 'Health Issue', 'Other'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [claimsRes, earningsRes] = await Promise.all([
        claimsAPI.getAll(),
        earningsAPI.getAll(),
      ]);
      setClaims(claimsRes.data);
      setEarnings(earningsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.reason) newErrors.reason = 'Please select a reason';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.weekReference) newErrors.weekReference = 'Please select a week';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await claimsAPI.create(formData);
      if (data.status === 'UNDER_REVIEW') {
        toast('Claim flagged for review by fraud detection', { icon: '⚠️' });
      } else {
        toast.success('Claim approved! Payout: INR ' + data.approvedAmount.toLocaleString());
      }
      setFormData({ reason: '', description: '', weekReference: '' });
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Failed to submit claim');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const pendingClaims = claims.filter((c) => c.status === 'PENDING' || c.status === 'UNDER_REVIEW');
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED');
  const rejectedClaims = claims.filter((c) => c.status === 'REJECTED');
  const totalPayout = approvedClaims.reduce((sum, c) => sum + c.approvedAmount, 0);

  return (
    <div>
      <div className="page-header">
        <h2>Insurance Claims</h2>
        <p>Request and track your insurance claims</p>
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
            <h3>Approved</h3>
            <div className="card-icon green"><i className="fa-solid fa-circle-check"></i></div>
          </div>
          <div className="value">{approvedClaims.length}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Pending Review</h3>
            <div className="card-icon yellow"><i className="fa-solid fa-clock"></i></div>
          </div>
          <div className="value">{pendingClaims.length}</div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3>Total Payout</h3>
            <div className="card-icon green"><i className="fa-solid fa-wallet"></i></div>
          </div>
          <div className="value">INR {totalPayout.toLocaleString()}</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-file-circle-plus" style={{ marginRight: 8, color: 'var(--primary)' }}></i>File a New Claim</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? (
              <><i className="fa-solid fa-xmark"></i> Cancel</>
            ) : (
              <><i className="fa-solid fa-plus"></i> New Claim</>
            )}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Reason <span className="required">*</span></label>
                  <select
                    className="form-control"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  >
                    <option value="">Select reason</option>
                    {reasons.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  {errors.reason && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.reason}</div>}
                </div>
                <div className="form-group">
                  <label>Week Reference <span className="required">*</span></label>
                  <select
                    className="form-control"
                    value={formData.weekReference}
                    onChange={(e) => setFormData({ ...formData, weekReference: e.target.value })}
                  >
                    <option value="">Select week</option>
                    {earnings.map((e) => (
                      <option key={e.id} value={e.weekStartDate}>
                        Week of {new Date(e.weekStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - INR {e.totalEarnings.toLocaleString()}
                      </option>
                    ))}
                  </select>
                  {errors.weekReference && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.weekReference}</div>}
                </div>
              </div>
              <div className="form-group">
                <label>Description <span className="required">*</span></label>
                <textarea
                  className="form-control"
                  placeholder="Describe the situation that led to income loss..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
                {errors.description && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {errors.description}</div>}
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <><i className="fa-solid fa-spinner fa-spin"></i> Submitting...</>
                ) : (
                  <><i className="fa-solid fa-paper-plane"></i> Submit Claim</>
                )}
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h3><i className="fa-solid fa-clock-rotate-left" style={{ marginRight: 8, color: 'var(--primary)' }}></i>Claims History</h3>
        </div>
        {claims.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Reason</th>
                  <th>Description</th>
                  <th>Week</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Fraud Check</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim) => (
                  <tr key={claim.id}>
                    <td style={{ fontWeight: 600 }}>{claim.reason}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {claim.description}
                    </td>
                    <td>{claim.weekReference ? new Date(claim.weekReference).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '-'}</td>
                    <td>
                      <span className={`badge ${claim.status.toLowerCase().replace(/ /g, '-').replace('_', '-')}`}>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><i className="fa-solid fa-clipboard"></i></div>
              <h4>No claims filed</h4>
              <p>File a claim when you experience income disruption</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Claims;
