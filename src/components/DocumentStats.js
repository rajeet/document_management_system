import React from 'react';
import './DocumentStats.css';

const DocumentStats = ({ stats }) => {
  if (!stats) {
    return <div className="document-stats">Loading statistics...</div>;
  }

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="document-stats">
      <h2>Statistics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-value">{stats.total_documents || 0}</div>
          <div className="stat-label">Total Documents</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💾</div>
          <div className="stat-value">
            {stats.total_size_display || formatSize(stats.total_size || 0)}
          </div>
          <div className="stat-label">Total Storage</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📁</div>
          <div className="stat-value">{stats.categories_count || 0}</div>
          <div className="stat-label">Categories</div>
        </div>
      </div>
    </div>
  );
};

export default DocumentStats;

