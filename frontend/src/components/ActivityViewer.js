import React, { useState, useEffect } from 'react';
import { getActivities, clearActivities, formatDate, getActivityDescription } from '../utils/activityTracker';
import '../styles/ActivityViewer.css';

function ActivityViewer() {
  const [activities, setActivities] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = () => {
    const data = getActivities();
    setActivities(data);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all activities? This cannot be undone.')) {
      clearActivities();
      setActivities([]);
    }
  };

  const handleExport = () => {
    const csv = generateCSV();
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `archie-activities-${new Date().toISOString().split('T')[0]}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const generateCSV = () => {
    let csv = 'Timestamp,Activity,Details,Type\n';
    activities.forEach(activity => {
      const timestamp = formatDate(activity.timestamp);
      const description = getActivityDescription(activity);
      const details = JSON.stringify(activity.details).replace(/,/g, ';');
      const type = activity.type;
      csv += `"${timestamp}","${description}","${details}","${type}"\n`;
    });
    return csv;
  };

  let filteredActivities = activities;
  
  if (filterType !== 'ALL') {
    filteredActivities = activities.filter(a => a.type === filterType);
  }

  if (sortBy === 'oldest') {
    filteredActivities = [...filteredActivities].reverse();
  }

  const getActivityTypeColor = (type) => {
    const colors = {
      LOGIN: '#4ade80',
      LOGOUT: '#ef4444',
      GENERATE_BLUEPRINT: '#3b82f6',
      ADD_CUSTOM_ROOM: '#8b5cf6',
      SWITCH_TAB: '#f59e0b',
      DELETE_ELEMENT: '#ef4444',
      VISIT_DASHBOARD: '#06b6d4',
      VISIT_LANDING: '#10b981'
    };
    return colors[type] || '#a2a2a7';
  };

  const uniqueActivityTypes = ['ALL', ...new Set(activities.map(a => a.type))];

  return (
    <div className="activity-viewer-container">
      <div className="activity-viewer-header">
        <h2>📊 User Activity Log</h2>
        <div className="activity-stats">
          <span className="stat-badge">Total Activities: {activities.length}</span>
          <span className="stat-badge">Recent 24h: {activities.filter(a => {
            const actDate = new Date(a.timestamp);
            const now = new Date();
            const diff = now.getTime() - actDate.getTime();
            return diff < 86400000; // 24 hours in ms
          }).length}</span>
        </div>
      </div>

      <div className="activity-controls">
        <div className="control-group">
          <label>Filter by Activity:</label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
            {uniqueActivityTypes.map(type => (
              <option key={type} value={type}>
                {type === 'ALL' ? 'All Activities' : type}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Sort:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        <div className="control-buttons">
          <button className="export-btn" onClick={handleExport} disabled={activities.length === 0}>
            📥 Export to CSV
          </button>
          <button className="clear-btn" onClick={handleClearAll} disabled={activities.length === 0}>
            🗑️ Clear All
          </button>
        </div>
      </div>

      <div className="activity-table-wrapper">
        {filteredActivities.length > 0 ? (
          <table className="activity-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Activity Type</th>
                <th>Description</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.map((activity) => (
                <tr key={activity.id} className="activity-row">
                  <td className="timestamp-cell">
                    {formatDate(activity.timestamp)}
                  </td>
                  <td className="type-cell">
                    <span 
                      className="type-badge"
                      style={{ backgroundColor: getActivityTypeColor(activity.type) + '20', 
                               borderColor: getActivityTypeColor(activity.type),
                               color: getActivityTypeColor(activity.type) }}
                    >
                      {activity.type}
                    </span>
                  </td>
                  <td className="description-cell">
                    {getActivityDescription(activity)}
                  </td>
                  <td className="details-cell">
                    {Object.keys(activity.details).length > 0 ? (
                      <div className="details-preview">
                        {Object.entries(activity.details).map(([key, value]) => (
                          <div key={key} className="detail-item">
                            <strong>{key}:</strong> {JSON.stringify(value)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="no-details">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-activities">
            <div className="no-activities-icon">📭</div>
            <p>No activities recorded yet</p>
            <small>Activities will appear here as you use the application</small>
          </div>
        )}
      </div>

      <div className="activity-footer">
        <p>Activities are stored locally in your browser and limited to the 1000 most recent entries.</p>
      </div>
    </div>
  );
}

export default ActivityViewer;
