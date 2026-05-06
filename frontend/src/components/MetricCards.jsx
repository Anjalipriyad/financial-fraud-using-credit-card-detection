import React from 'react';

const COLORS = {
  fraud: '#e24b4a', fraudBg: '#fcebeb', fraudText: '#a32d2d',
  legit: '#639922', legitBg: '#eaf3de', legitText: '#3b6d11',
  review: '#ef9f27', reviewBg: '#faeeda', reviewText: '#854f0b',
  bar: '#f1efe8', border: '#e0e0e0', muted: '#888780'
};

const MetricCards = ({ stats, loading }) => {
  const Card = ({ label, value, subLabel, valueColor }) => (
    <div style={{
      backgroundColor: COLORS.bar,
      padding: '14px 16px',
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      border: `1px solid ${COLORS.border}`
    }}>
      <div style={{ fontSize: '12px', color: COLORS.muted, marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '22px', fontWeight: 500, color: valueColor || '#000' }}>
        {loading || !stats ? '---' : value}
      </div>
      {subLabel && (
        <div style={{ fontSize: '12px', color: COLORS.muted, marginTop: '4px' }}>
          {subLabel}
        </div>
      )}
    </div>
  );

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem'
    }}>
      <Card 
        label="Total Transactions" 
        value={(stats?.total_transactions || 0).toLocaleString()} 
        subLabel="Lifetime volume"
      />
      <Card 
        label="Fraud Detected" 
        value={(stats?.fraud_count || 0).toLocaleString()} 
        valueColor={COLORS.fraud}
        subLabel="Flagged by model"
      />
      <Card 
        label="Model Accuracy" 
        value={`${stats?.accuracy || 0}%`} 
        valueColor={COLORS.legit}
        subLabel="Latest eval set"
      />
      <Card 
        label="Avg Fraud Amount" 
        value={`$${(stats?.avg_fraud_amount || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}`} 
        subLabel="Per transaction"
      />
    </div>
  );
};

export default MetricCards;
