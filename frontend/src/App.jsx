import React, { useState, useEffect } from 'react';
import { getStats, getRecentTransactions } from './api/api';
import Sidebar from './components/Sidebar';
import MetricCards from './components/MetricCards';
import FraudBarChart from './components/FraudBarChart';
import ModelPerformance from './components/ModelPerformance';
import TransactionsTable from './components/TransactionsTable';

const App = () => {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = async () => {
    try {
      const [statsData, transactionsData] = await Promise.all([
        getStats(),
        getRecentTransactions()
      ]);
      setStats(statsData);
      setTransactions(transactionsData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    }
  };

  useEffect(() => {
    const initFetch = async () => {
      setLoading(true);
      await fetchData();
      setLoading(false);
    };

    initFetch();

    // Auto Refresh every 30 seconds
    const intervalId = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  });

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f4f7fa', color: '#333', overflow: 'hidden' }}>
      
      {/* Sidebar on the left */}
      <Sidebar />

      {/* Main content on the right */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top bar */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#1a202c' }}>Dashboard</h1>
            <p style={{ margin: '0.5rem 0 0 0', color: '#718096', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {todayDate} 
              <span style={{ padding: '0.2rem 0.6rem', backgroundColor: '#e2e8f0', color: '#4a5568', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                Last 24h
              </span>
            </p>
          </div>
          <button style={{ 
            backgroundColor: '#3182ce', 
            color: 'white', 
            border: 'none', 
            padding: '0.6rem 1.2rem', 
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.9rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Run Model
          </button>
        </header>

        {/* Metric Cards Section */}
        <div style={{ marginBottom: '2rem' }}>
          <MetricCards stats={stats} loading={loading} />
        </div>

        {/* Two Column Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          <FraudBarChart data={stats?.weekly_fraud} />
          <ModelPerformance stats={stats} />
        </div>

        {/* Transactions Table Section */}
        <div style={{ paddingBottom: '2rem' }}>
          <TransactionsTable transactions={transactions} loading={loading} />
        </div>

      </main>
    </div>
  );
};

export default App;
