/**
 * LayersPanel.jsx - Layer Management UI Component
 * Displays and manages blueprint layers with visibility, lock, and color controls
 */

import React, { useState } from 'react';
import '../styles/ArchitecturalElements.css';

function LayersPanel({ layers, activeLayer, onLayerSelect, onLayerVisibilityToggle, onLayerLockToggle, onLayerColorChange }) {
  const [showColorPicker, setShowColorPicker] = useState(null);
  const [customColor, setCustomColor] = useState('#ffffff');

  const layerArray = layers instanceof Map ? Array.from(layers.values()) : [];

  const handleColorChange = (layerName, color) => {
    onLayerColorChange(layerName, color);
    setShowColorPicker(null);
  };

  return (
    <div className="layers-panel">
      <div className="layers-panel-header">
        <span className="layers-panel-title">🗂️ Layers</span>
        <span className="entity-stats-badge">
          <span className="stat-icon">📊</span>
          {layerArray.length}
        </span>
      </div>

      {layerArray.map(layer => (
        <div
          key={layer.name}
          className={`layer-item ${activeLayer === layer.name ? 'active' : ''}`}
          onClick={() => onLayerSelect(layer.name)}
        >
          {/* Visibility Toggle */}
          <button
            className={`layer-visibility-toggle ${layer.visible ? 'visible' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onLayerVisibilityToggle(layer.name);
            }}
            title={layer.visible ? 'Hide layer' : 'Show layer'}
          >
            {layer.visible ? '👁' : '🚫'}
          </button>

          {/* Color Indicator */}
          <div
            className="layer-color-indicator"
            style={{ backgroundColor: layer.color }}
            onClick={(e) => {
              e.stopPropagation();
              setShowColorPicker(layer.name);
            }}
            title="Click to change color"
          />

          {/* Layer Name */}
          <span className="layer-name" title={layer.description}>
            {layer.name}
          </span>

          {/* Lock Toggle */}
          <button
            className={`layer-lock-btn ${layer.locked ? 'locked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onLayerLockToggle(layer.name);
            }}
            title={layer.locked ? 'Unlock layer' : 'Lock layer'}
          >
            {layer.locked ? '🔒' : '🔓'}
          </button>

          {/* Color Picker */}
          {showColorPicker === layer.name && (
            <div
              style={{
                position: 'fixed',
                zIndex: 1000,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-light)',
                borderRadius: '6px',
                padding: '8px',
                minWidth: '200px',
                boxShadow: 'var(--glass-shadow)',
                backdropFilter: 'blur(20px)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Select Color
                </label>
                <input
                  type="color"
                  value={layer.color}
                  onChange={(e) => handleColorChange(layer.name, e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    border: '1px solid var(--border-light)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                />
              </div>

              {/* Quick color presets */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px', marginBottom: '8px' }}>
                {['#ffffff', '#ffeb99', '#87ceeb', '#d1d1d6', '#636366', '#ffd700'].map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(layer.name, color)}
                    style={{
                      width: '24px',
                      height: '24px',
                      backgroundColor: color,
                      border: layer.color === color ? '2px solid var(--text-primary)' : '1px solid var(--border-light)',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    title={color}
                  />
                ))}
              </div>

              <button
                onClick={() => setShowColorPicker(null)}\n                style={{
                  width: '100%',
                  padding: '6px 8px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  transition: 'all 0.2s ease'
                }}
              >
                Done
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Legend */}
      <div style={{
        marginTop: '12px',
        paddingTop: '12px',
        borderTop: '1px solid var(--border-light)',
        fontSize: '0.7rem',
        color: 'var(--text-muted)'
      }}>
        <p style={{ margin: '0 0 4px 0' }}>👁 = Visible | 🚫 = Hidden</p>
        <p style={{ margin: '0' }}>🔒 = Locked | 🔓 = Unlocked</p>
      </div>
    </div>
  );
}

export default LayersPanel;
