import React from 'react';

const COLORS = {
  fraud: '#e24b4a', fraudBg: '#fcebeb', fraudText: '#a32d2d',
  legit: '#639922', legitBg: '#eaf3de', legitText: '#3b6d11',
  review: '#ef9f27', reviewBg: '#faeeda', reviewText: '#854f0b',
  bar: '#f1efe8', border: '#e0e0e0', muted: '#888780'
};

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = new Date() - new Date(dateStr);
  if (isNaN(diffMs)) return dateStr;
  
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${Math.max(0, diffMins)}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
};

const TransactionsTable = ({ transactions, loading }) => {
  
  const getStatusStyles = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'fraud') return { bg: COLORS.fraudBg, text: COLORS.fraudText };
    if (s === 'review' || s === 'legitimate') {
      if (s === 'legitimate') return { bg: COLORS.legitBg, text: COLORS.legitText };
      return { bg: COLORS.reviewBg, text: COLORS.reviewText };
    }
    return { bg: COLORS.bar, text: COLORS.muted };
  };

  const getConfidenceColor = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'fraud') return COLORS.fraud;
    if (s === 'legitimate') return COLORS.legit;
    return COLORS.review;
  };

  const thStyle = {
    padding: '12px 16px',
    textAlign: 'left',
    color: COLORS.muted,
    fontSize: '12px',
    fontWeight: 500,
    borderBottom: `1px solid ${COLORS.border}`
  };

  const tdStyle = {
    padding: '14px 16px',
    fontSize: '13px',
    borderBottom: `1px solid ${COLORS.border}`
  };

  const skeletonRows = Array(5).fill(0).map((_, i) => (
    <tr key={`skeleton-${i}`}>
      <td style={tdStyle}><div style={{ height: '16px', backgroundColor: COLORS.bar, borderRadius: '4px', width: '80px' }} /></td>
      <td style={tdStyle}><div style={{ height: '16px', backgroundColor: COLORS.bar, borderRadius: '4px', width: '60px' }} /></td>
      <td style={tdStyle}><div style={{ height: '16px', backgroundColor: COLORS.bar, borderRadius: '4px', width: '50px' }} /></td>
      <td style={tdStyle}><div style={{ height: '24px', backgroundColor: COLORS.bar, borderRadius: '12px', width: '70px' }} /></td>
      <td style={tdStyle}><div style={{ height: '16px', backgroundColor: COLORS.bar, borderRadius: '4px', width: '40px' }} /></td>
    </tr>
  ));

  const rows = (transactions || []).map((txn, i) => {
    const styles = getStatusStyles(txn.status);
    const confColor = getConfidenceColor(txn.status);
    
    return (
      <tr key={txn.id || i}>
        <td style={{ ...tdStyle, fontFamily: 'monospace', color: '#555' }}>
          {txn.id}
        </td>
        <td style={{ ...tdStyle, fontWeight: 500 }}>
          ${parseFloat(txn.amount || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
        </td>
        <td style={{ ...tdStyle, color: COLORS.muted }}>
          {formatTimeAgo(txn.timestamp)}
        </td>
        <td style={tdStyle}>
          <span style={{
            backgroundColor: styles.bg,
            color: styles.text,
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'inline-block'
          }}>
            {txn.status}
          </span>
        </td>
        <td style={{ ...tdStyle, color: confColor, fontWeight: 500 }}>
          {txn.confidence}%
        </td>
      </tr>
    );
  });

  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: '8px',
      border: `1px solid ${COLORS.border}`,
      overflowX: 'auto'
    }}>
      <div style={{ padding: '1.2rem 1.5rem', borderBottom: `1px solid ${COLORS.border}` }}>
        <h3 style={{ margin: 0, fontSize: '1rem' }}>Recent Transactions</h3>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thStyle}>Transaction ID</th>
            <th style={thStyle}>Amount</th>
            <th style={thStyle}>Time</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {loading ? skeletonRows : rows}
          {!loading && rows.length === 0 && (
            <tr>
              <td colSpan="5" style={{ ...tdStyle, textAlign: 'center', color: COLORS.muted }}>
                No recent transactions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;
