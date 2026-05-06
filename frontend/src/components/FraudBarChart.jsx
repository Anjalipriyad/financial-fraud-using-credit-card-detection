import React from 'react';

const COLORS = {
  fraud: '#e24b4a', fraudBg: '#fcebeb', fraudText: '#a32d2d',
  legit: '#639922', legitBg: '#eaf3de', legitText: '#3b6d11',
  review: '#ef9f27', reviewBg: '#faeeda', reviewText: '#854f0b',
  bar: '#f1efe8', border: '#e0e0e0', muted: '#888780'
};

const FraudBarChart = ({ data }) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const chartData = data || [0, 0, 0, 0, 0, 0, 0];
  const maxVal = Math.max(...chartData, 1);

  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '1.5rem',
      borderRadius: '8px',
      border: `1px solid ${COLORS.border}`
    }}>
      <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Weekly Fraud Activity</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {chartData.map((val, idx) => {
          const percentage = (val / maxVal) * 100;
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '30px', fontSize: '12px', color: COLORS.muted }}>
                {days[idx]}
              </div>
              <div style={{ flex: 1, backgroundColor: COLORS.border, height: '8px', borderRadius: '4px', position: 'relative' }}>
                <div style={{ 
                  position: 'absolute', top: 0, left: 0, height: '100%', 
                  backgroundColor: COLORS.fraud, 
                  borderRadius: '4px',
                  width: `${percentage}%`,
                  transition: 'width 0.5s ease-in-out'
                }} />
              </div>
              <div style={{ width: '30px', fontSize: '12px', textAlign: 'right', fontWeight: 500 }}>
                {val}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FraudBarChart;
