/**
 * AutoCADViewer.jsx - Displays AutoCAD blueprints in architectural format
 * Renders walls, doors, windows, dimensions, and annotations
 */

import React, { useState, useEffect } from 'react';

function AutoCADViewer({ blueprint, onClose }) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [selectedElement, setSelectedElement] = useState(null);
  const [showGrid, setShowGrid] = useState(true);

  const scale = 1; // already scaled in parser
  
  // Calculate bounds from actual wall data
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  
  if (blueprint.walls && blueprint.walls.length > 0) {
    blueprint.walls.forEach(wall => {
      minX = Math.min(minX, wall.x1 || 0, wall.x2 || 0);
      maxX = Math.max(maxX, wall.x1 || 0, wall.x2 || 0);
      minY = Math.min(minY, wall.y1 || 0, wall.y2 || 0);
      maxY = Math.max(maxY, wall.y1 || 0, wall.y2 || 0);
    });
  }
  
  const padding = 60;
  const contentW = maxX > minX ? maxX - minX : (blueprint.plotWidth || 30) * 6;
  const contentH = maxY > minY ? maxY - minY : (blueprint.plotLength || 60) * 6;
  const plotW = Math.max(contentW, 200);
  const plotH = Math.max(contentH, 300);
  const svgW = plotW + padding * 2;
  const svgH = plotH + padding * 2;
  const offsetX = minX > -Infinity ? minX : padding;
  const offsetY = minY > -Infinity ? minY : padding;

  const handleZoom = (direction) => {
    setZoomLevel(prev => 
      direction === 'in' 
        ? Math.min(prev + 0.2, 3) 
        : Math.max(prev - 0.2, 0.5)
    );
  };

  const handleReset = () => {
    setZoomLevel(1);
    setPanX(0);
    setPanY(0);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000
    }}>
      {/* Header */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-light)',
        padding: '12px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
            📐 {blueprint.source || 'Blueprint Viewer'}
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {blueprint.plotWidth}' × {blueprint.plotLength}' | {blueprint.bedrooms} Bedrooms | {blueprint.storeys} Floor(s)
          </p>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '1.5rem',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>
      </div>

      {/* Toolbar */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-light)',
        padding: '12px 20px',
        display: 'flex',
        gap: '12px',
        alignItems: 'center'
      }}>
        <button
          onClick={() => handleZoom('in')}
          style={{
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid #00ff88',
            color: '#00ff88',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          🔍+ Zoom In
        </button>
        <button
          onClick={() => handleZoom('out')}
          style={{
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid #00ff88',
            color: '#00ff88',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          🔍- Zoom Out
        </button>
        <button
          onClick={() => setShowGrid(!showGrid)}
          style={{
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid #00ff88',
            color: '#00ff88',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          {showGrid ? '🔲 Hide Grid' : '🔲 Show Grid'}
        </button>
        <button
          onClick={handleReset}
          style={{
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid #00ff88',
            color: '#00ff88',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }}
        >
          ↺ Reset
        </button>
        <div style={{ marginLeft: 'auto', color: '#00ff88', fontSize: '0.85rem', fontWeight: 'bold' }}>
          Zoom: {(zoomLevel * 100).toFixed(0)}%
        </div>
      </div>

      {/* Canvas */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        background: '#1a1a2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <svg
          width={svgW}
          height={svgH}
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{
            background: '#0f0f1e',
            border: '3px solid #00ff88',
            borderRadius: '8px',
            transform: `scale(${zoomLevel}) translate(${panX}px, ${panY}px)`,
            transformOrigin: 'center',
            transition: 'transform 0.3s ease',
            cursor: 'grab',
            filter: 'drop-shadow(0 0 20px rgba(0, 255, 136, 0.3))'
          }}
        >
          {/* Grid */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="#0f0f1e" />
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0, 255, 136, 0.1)" strokeWidth="0.5" />
            </pattern>
            <pattern id="gridMajor" width="120" height="120" patternUnits="userSpaceOnUse">
              <path d="M 120 0 L 0 0 0 120" fill="none" stroke="rgba(0, 255, 136, 0.2)" strokeWidth="1" />
            </pattern>
          </defs>
          
          {showGrid && (
            <>
              <rect width={svgW} height={svgH} fill="url(#grid)" />
              <rect width={svgW} height={svgH} fill="url(#gridMajor)" />
            </>
          )}

          {/* Plot boundary - Enhanced */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          <rect
            x={padding}
            y={padding}
            width={plotW}
            height={plotH}
            fill="rgba(15, 15, 30, 0.8)"
            stroke="#00ff88"
            strokeWidth="3"
            filter="url(#glow)"
          />
          
          {/* Plot boundary inner */}
          <rect
            x={padding + 2}
            y={padding + 2}
            width={plotW - 4}
            height={plotH - 4}
            fill="none"
            stroke="rgba(0, 255, 136, 0.3)"
            strokeWidth="1"
            strokeDasharray="5,5"
          />

          {/* Dimensions labels */}
          <text
            x={padding + plotW / 2}
            y={padding - 15}
            fill="var(--text-secondary)"
            fontSize="12"
            textAnchor="middle"
            fontFamily="JetBrains Mono"
          >
            Width: {blueprint.plotWidth}' 
          </text>
          <text
            x={padding - 15}
            y={padding + plotH / 2}
            fill="var(--text-secondary)"
            fontSize="12"
            textAnchor="middle"
            fontFamily="JetBrains Mono"
            transform={`rotate(-90, ${padding - 15}, ${padding + plotH / 2})`}
          >
            Length: {blueprint.plotLength}'
          </text>

          {/* Walls */}
          {blueprint.walls && blueprint.walls.length > 0 && blueprint.walls.map((wall, idx) => {
            const isWallSelected = selectedElement?.type === 'wall' && selectedElement?.data === wall;
            const x1 = wall.x1 + padding;
            const y1 = wall.y1 + padding;
            const x2 = wall.x2 + padding;
            const y2 = wall.y2 + padding;
            return (
              <g key={`wall-${idx}`} onClick={() => setSelectedElement({ type: 'wall', data: wall })}>
                {isWallSelected && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#ff00ff"
                    strokeWidth={(wall.thickness || 8) + 4}
                    opacity="0.5"
                    filter="url(#glow)"
                  />
                )}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isWallSelected ? '#ff00ff' : '#00ff88'}
                  strokeWidth={wall.thickness || 8}
                  opacity="1"
                  style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                />
              </g>
            );
          })}}

          {/* Doors */}
          {blueprint.doors && blueprint.doors.map((door, idx) => {
            const isDoorSelected = selectedElement?.type === 'door' && selectedElement?.data === door;
            const cx = door.x + padding;
            const cy = door.y + padding;
            return (
              <g key={`door-${idx}`} onClick={() => setSelectedElement({ type: 'door', data: door })}>
                {isDoorSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="18"
                    fill="none"
                    stroke="#ff00ff"
                    strokeWidth="3"
                    opacity="0.7"
                    filter="url(#glow)"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="12"
                  fill={isDoorSelected ? 'rgba(255, 0, 255, 0.2)' : 'rgba(255, 184, 82, 0.1)'}
                  stroke={isDoorSelected ? '#ff00ff' : '#ffb852'}
                  strokeWidth="3"
                  style={{ cursor: 'pointer' }}
                />
                <text
                  x={cx}
                  y={cy + 5}
                  fill={isDoorSelected ? '#ff00ff' : '#ffb852'}
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ pointerEvents: 'none' }}
                >
                  🚪
                </text>
              </g>
            );
          })}

          {/* Windows */}
          {blueprint.windows && blueprint.windows.map((window, idx) => {
            const isWindowSelected = selectedElement?.type === 'window' && selectedElement?.data === window;
            const wx = (window.x + padding) - 15;
            const wy = (window.y + padding) - 5;
            return (
              <g key={`window-${idx}`} onClick={() => setSelectedElement({ type: 'window', data: window })}>
                {isWindowSelected && (
                  <rect
                    x={wx - 3}
                    y={wy - 3}
                    width="36"
                    height="16"
                    fill="none"
                    stroke="#ff00ff"
                    strokeWidth="3"
                    opacity="0.7"
                    filter="url(#glow)"
                  />
                )}
                <rect
                  x={wx}
                  y={wy}
                  width="30"
                  height="10"
                  fill={isWindowSelected ? 'rgba(0, 200, 255, 0.2)' : 'rgba(0, 200, 255, 0.1)'}
                  stroke={isWindowSelected ? '#ff00ff' : '#00c8ff'}
                  strokeWidth="2"
                  style={{ cursor: 'pointer' }}
                />
                <line x1={wx + 15} y1={wy} x2={wx + 15} y2={wy + 10} stroke={isWindowSelected ? '#ff00ff' : '#00c8ff'} strokeWidth="1" />
                <text
                  x={window.x || padding + plotW / 2}
                  y={window.y ? window.y - 20 : padding + plotH / 2 - 20}
                  fill={isWindowSelected ? '#ff00ff' : '#00c8ff'}
                  fontSize="14"
                  fontWeight="bold"
                  textAnchor="middle"
                  style={{ pointerEvents: 'none' }}
                >
                  🪟
                </text>
              </g>
            );
          })}

          {/* Dimensions */}
          {blueprint.dimensions && blueprint.dimensions.map((dim, idx) => {
            const isDimSelected = selectedElement?.type === 'dimension' && selectedElement?.data === dim;
            return (
              <g key={`dim-${idx}`} onClick={() => setSelectedElement({ type: 'dimension', data: dim })}>
                {/* Extension lines */}
                <line x1={dim.x1} y1={dim.y1} x2={dim.x1} y2={dim.y1 - 20} stroke="#ffaa00" strokeWidth="1" opacity="0.6" />
                <line x1={dim.x2} y1={dim.y2} x2={dim.x2} y2={dim.y2 - 20} stroke="#ffaa00" strokeWidth="1" opacity="0.6" />
                {/* Dimension line */}
                <line
                  x1={dim.x1}
                  y1={dim.y1 - 20}
                  x2={dim.x2}
                  y2={dim.y2 - 20}
                  stroke={isDimSelected ? '#ff00ff' : '#ffaa00'}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  style={{ cursor: 'pointer' }}
                />
                {/* Arrows */}
                <polygon points={`${dim.x1},${dim.y1 - 20} ${dim.x1 - 4},${dim.y1 - 16} ${dim.x1 - 4},${dim.y1 - 24}`} fill={isDimSelected ? '#ff00ff' : '#ffaa00'} />
                <polygon points={`${dim.x2},${dim.y2 - 20} ${dim.x2 + 4},${dim.y2 - 16} ${dim.x2 + 4},${dim.y2 - 24}`} fill={isDimSelected ? '#ff00ff' : '#ffaa00'} />
                {/* Label */}
                <text
                  x={(dim.x1 + dim.x2) / 2}
                  y={(dim.y1 + dim.y2) / 2 - 28}
                  fill={isDimSelected ? '#ff00ff' : '#ffaa00'}
                  fontSize="12"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono"
                  style={{ cursor: 'pointer', background: 'rgba(0,0,0,0.8)', pointerEvents: 'none' }}
                >
                  {dim.label || 'DIM'}
                </text>
              </g>
            );
          })}

          {/* Annotations */}
          {blueprint.annotations && blueprint.annotations.map((anno, idx) => {
            const isTextSelected = selectedElement?.type === 'text' && selectedElement?.data === anno;
            return (
              <g key={`anno-${idx}`} onClick={() => setSelectedElement({ type: 'text', data: anno })}>
                {isTextSelected && (
                  <rect
                    x={anno.x - 5}
                    y={anno.y - (anno.fontSize || 12)}
                    width={(anno.text?.length || 5) * 6 + 10}
                    height={(anno.fontSize || 12) + 4}
                    fill="rgba(255, 0, 255, 0.1)"
                    stroke="#ff00ff"
                    strokeWidth="1"
                  />
                )}
                <text
                  x={anno.x}
                  y={anno.y}
                  fill={isTextSelected ? '#ff00ff' : '#00ff88'}
                  fontSize={anno.fontSize || 12}
                  fontWeight={isTextSelected ? 'bold' : 'normal'}
                  fontFamily="JetBrains Mono"
                  style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                >
                  {anno.text}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Properties Panel */}
      {selectedElement && (
        <div style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          borderTop: '2px solid #00ff88',
          padding: '16px 20px',
          maxHeight: '200px',
          overflowY: 'auto',
          color: '#00ff88',
          fontSize: '0.85rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <strong>📋 {selectedElement.type.toUpperCase()}</strong>
            <button
              onClick={() => setSelectedElement(null)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#00ff88',
                cursor: 'pointer',
                fontSize: '1.2rem'
              }}
            >
              ✕
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <span style={{ color: '#00ff88', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>TYPE</span>
              <code style={{ background: 'rgba(0, 255, 136, 0.1)', padding: '4px 8px', borderRadius: '3px', color: '#00ff88', border: '1px solid #00ff88' }}>
                {selectedElement.type}
              </code>
            </div>
            {selectedElement.data && Object.entries(selectedElement.data).slice(0, 3).map(([key, val]) => (
              <div key={key}>
                <span style={{ color: '#00ff88', display: 'block', marginBottom: '4px', fontSize: '0.75rem' }}>{key.toUpperCase()}</span>
                <code style={{ background: 'rgba(0, 255, 136, 0.1)', padding: '4px 8px', borderRadius: '3px', color: '#00ff88', border: '1px solid #00ff88' }}>
                  {typeof val === 'number' ? val.toFixed(2) : String(val).substring(0, 20)}
                </code>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AutoCADViewer;
