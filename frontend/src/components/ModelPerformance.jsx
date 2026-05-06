import React from 'react';

const COLORS = {
  fraud: '#e24b4a', fraudBg: '#fcebeb', fraudText: '#a32d2d',
  legit: '#639922', legitBg: '#eaf3de', legitText: '#3b6d11',
  review: '#ef9f27', reviewBg: '#faeeda', reviewText: '#854f0b',
  bar: '#f1efe8', border: '#e0e0e0', muted: '#888780'
};

const ModelPerformance = ({ stats }) => {
  const metrics = [
    { label: 'Precision', value: 97.4, color: COLORS.legit },
    { label: 'Recall', value: 94.1, color: COLORS.legit },
    { label: 'F1 Score', value: 95.7, color: COLORS.legit },
    { label: 'ROC-AUC', value: 99.2, color: '#1d9e75' }
  ];

  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '1.5rem',
      borderRadius: '8px',
      border: `1px solid ${COLORS.border}`,
      display: 'flex',
      flexDirection: 'column'
    }}>
      <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Model Performance</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
        {metrics.map(metric => (
          <div key={metric.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: COLORS.muted }}>{metric.label}</span>
              <span style={{ fontWeight: 500 }}>{metric.value}%</span>
            </div>
            <div style={{ backgroundColor: COLORS.border, height: '8px', borderRadius: '4px', position: 'relative' }}>
              <div style={{ 
                position: 'absolute', top: 0, left: 0, height: '100%', 
                backgroundColor: metric.color, 
                borderRadius: '4px',
                width: `${metric.value}%` 
              }} />
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ 
        marginTop: '1.5rem', 
        paddingTop: '1rem', 
        borderTop: `1px solid ${COLORS.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: COLORS.muted }}>Active Model:</span>
          <span style={{ 
            backgroundColor: COLORS.legitBg, 
            color: COLORS.legitText, 
            padding: '2px 8px', 
            borderRadius: '12px',
            fontWeight: 500
          }}>
            XGBoost
          </span>
        </div>
        <span style={{ color: COLORS.muted }}>
          Last trained 2 days ago
        </span>
      </div>
    </div>
  );
};

export default ModelPerformance;
