import React from 'react';

const COLORS = {
  fraud: '#e24b4a', fraudBg: '#fcebeb', fraudText: '#a32d2d',
  legit: '#639922', legitBg: '#eaf3de', legitText: '#3b6d11',
  review: '#ef9f27', reviewBg: '#faeeda', reviewText: '#854f0b',
  bar: '#f1efe8', border: '#e0e0e0', muted: '#888780'
};

const NAV_ITEMS = [
  { label: 'Dashboard', icon: '📊', active: true },
  { label: 'Live Monitor', icon: '👁️', active: false },
  { label: 'Alerts', icon: '⚠️', active: false },
  { label: 'Transactions', icon: '💳', active: false },
  { label: 'Model Stats', icon: '📈', active: false },
  { label: 'Settings', icon: '⚙️', active: false }
];

const Sidebar = () => {
  return (
    <div style={{
      width: '200px',
      backgroundColor: COLORS.bar,
      display: 'flex',
      flexDirection: 'column',
      borderRight: `1px solid ${COLORS.border}`,
      padding: '1.5rem 1rem',
      boxSizing: 'border-box',
      height: '100%'
    }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        🛡️ GuardAI
      </div>
      
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {NAV_ITEMS.map(item => (
          <div key={item.label} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.6rem 0.8rem',
            borderRadius: '6px',
            backgroundColor: item.active ? '#fff' : 'transparent',
            border: item.active ? `0.5px solid ${COLORS.border}` : '0.5px solid transparent',
            fontWeight: item.active ? 500 : 400,
            cursor: 'pointer',
            fontSize: '0.9rem',
            color: item.active ? '#000' : '#444'
          }}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>

      <div style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.6rem 0.8rem',
        cursor: 'pointer',
        fontSize: '0.9rem',
        color: '#444'
      }}>
        <div style={{
          width: '24px', height: '24px', borderRadius: '50%', backgroundColor: COLORS.border, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>👤</div>
        <span>My Account</span>
      </div>
    </div>
  );
};

export default Sidebar;
