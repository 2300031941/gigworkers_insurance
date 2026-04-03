import React, { useState, useEffect } from 'react';
import { plansAPI } from '../services/api';
import toast from 'react-hot-toast';

function InsurancePlans() {
  const [plans, setPlans] = useState([]);
  const [myPlan, setMyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [plansRes, myPlanRes] = await Promise.all([
        plansAPI.getAll(),
        plansAPI.getMyPlan(),
      ]);
      setPlans(plansRes.data);
      setMyPlan(myPlanRes.data);
    } catch (error) {
      toast.error('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (planId) => {
    setEnrolling(planId);
    try {
      await plansAPI.enroll(planId);
      toast.success('Successfully enrolled in plan!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data || 'Failed to enroll');
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const tierColors = {
    BASIC: { bg: '#f0fdf4', border: '#86efac', accent: '#16a34a' },
    STANDARD: { bg: '#eff6ff', border: '#93c5fd', accent: '#2563eb' },
    PREMIUM: { bg: '#fefce8', border: '#fde047', accent: '#ca8a04' },
  };

  const enrolled = myPlan?.enrolled;

  return (
    <div>
      <div className="page-header">
        <h2>Insurance Plans</h2>
        <p>Choose a weekly insurance plan that fits your needs. Premium is auto-deducted from your weekly earnings.</p>
      </div>

      {enrolled && (
        <div className="alert-success">
          <div className="alert-icon"><i className="fa-solid fa-circle-check"></i></div>
          <div className="alert-content">
            <h3>Currently Enrolled: {myPlan.plan.name}</h3>
            <p>INR {myPlan.plan.weeklyPremium}/week &middot; {Math.round(myPlan.plan.coveragePercentage * 100)}% coverage &middot; Max {myPlan.plan.maxClaimsPerMonth} claims/month</p>
          </div>
        </div>
      )}

      <div className="plans-grid">
        {plans.map((plan) => {
          const colors = tierColors[plan.tier] || tierColors.BASIC;
          const isCurrentPlan = enrolled && myPlan.plan?.id === plan.id;

          return (
            <div
              key={plan.id}
              className={`plan-card ${isCurrentPlan ? 'current' : ''}`}
              style={{
                borderColor: isCurrentPlan ? colors.accent : undefined,
                background: isCurrentPlan ? colors.bg : undefined,
              }}
            >
              {plan.tier === 'STANDARD' && (
                <div className="popular-badge">
                  POPULAR
                </div>
              )}

              <div className="plan-header">
                <div className="plan-icon"><i className="fa-solid fa-shield-halved" style={{ color: colors.accent }}></i></div>
                <h3 className="plan-name" style={{ color: colors.accent }}>
                  {plan.name}
                </h3>
                <p className="plan-desc">
                  {plan.description}
                </p>
              </div>

              <div className="plan-price">
                <div className="amount">INR {plan.weeklyPremium}</div>
                <div className="period">per week</div>
              </div>

              <div className="plan-features">
                {plan.coverageDetails.split('. ').filter(Boolean).map((detail, i) => (
                  <div key={i} className="plan-feature">
                    <span className="check"><i className="fa-solid fa-circle-check"></i></span>
                    <span>{detail.replace(/\.$/, '')}</span>
                  </div>
                ))}
              </div>

              <div className="plan-stats">
                <div className="plan-stat">
                  <div className="stat-value" style={{ color: colors.accent }}>
                    {Math.round(plan.coveragePercentage * 100)}%
                  </div>
                  <div className="stat-label">Coverage</div>
                </div>
                <div className="plan-stat">
                  <div className="stat-value" style={{ color: colors.accent }}>
                    {plan.maxClaimsPerMonth}
                  </div>
                  <div className="stat-label">Claims/Month</div>
                </div>
              </div>

              {isCurrentPlan ? (
                <button className="btn btn-success" style={{ width: '100%', justifyContent: 'center' }} disabled>
                  <i className="fa-solid fa-circle-check"></i> Current Plan
                </button>
              ) : enrolled ? (
                <button
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  disabled
                >
                  <i className="fa-solid fa-lock"></i> Switch Not Available
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', background: `linear-gradient(135deg, ${colors.accent}, ${colors.accent}dd)` }}
                  onClick={() => handleEnroll(plan.id)}
                  disabled={enrolling === plan.id}
                >
                  {enrolling === plan.id ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> Enrolling...</>
                  ) : (
                    <><i className="fa-solid fa-plus"></i> Enroll in {plan.name}</>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!enrolled && (
        <div className="alert-warning" style={{ marginTop: '24px' }}>
          <span className="alert-icon"><i className="fa-solid fa-triangle-exclamation"></i></span>
          <div className="alert-content">
            <h4>No Insurance Plan Selected</h4>
            <p>You must enroll in a plan before filing insurance claims. The weekly premium will be automatically deducted from your earnings each week you log data.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default InsurancePlans;
