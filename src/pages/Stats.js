import React, { useState, useEffect } from 'react';
import DocumentStats from '../components/DocumentStats';
import { getStats } from '../services/api';
import './Stats.css';

const Stats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading statistics...</div>;
  }

  return (
    <div className="stats-page">
      <div className="page-header">
        <h1>Statistics</h1>
        <p>Overview of your document collection</p>
      </div>
      <DocumentStats stats={stats} />
    </div>
  );
};

export default Stats;

