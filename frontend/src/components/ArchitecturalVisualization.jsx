import React, { useState, useRef, useEffect, useCallback } from 'react';

function ArchitecturalVisualization({ design, onClose }) {
  const [currentView, setCurrentView] = useState('perspective');
  const [renderMode] = useState('realistic');
  const [showMeasurements] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#e8f4f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (currentView === 'floorPlan') {
      renderFloorPlan2D(ctx);
    } else {
      render3DView(ctx);
    }
  }, [currentView, renderMode, showMeasurements]);

  const renderFloorPlan2D = useCallback((ctx) => {
    const plan = design.floorPlan2D;
    const scale = 1.5;
    const offsetX = 100;
    const offsetY = 100;
    const canvas = canvasRef.current;

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    if (showMeasurements) {
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
    }

    // Draw walls
    ctx.strokeStyle = '#2c3e50';
    plan.walls.forEach(wall => {
      const x1 = wall.x1 * scale + offsetX;
      const y1 = wall.y1 * scale + offsetY;
      const x2 = wall.x2 * scale + offsetX;
      const y2 = wall.y2 * scale + offsetY;
      
      ctx.lineWidth = wall.type === 'exterior' ? 10 : 6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    // Draw doors
    ctx.fillStyle = '#8B4513';
    plan.doors.forEach(door => {
      const x = door.x * scale + offsetX;
      const y = door.y * scale + offsetY;
      const width = (door.width || 36) * scale / 6;
      
      ctx.fillRect(x - width / 2, y - 3, width, 6);
    });

    // Draw windows
    ctx.fillStyle = '#87CEEB';
    plan.windows.forEach(window => {
      const x = window.x * scale + offsetX;
      const y = window.y * scale + offsetY;
      const width = (window.width || 48) * scale / 6;
      
      ctx.fillRect(x - width / 2, y - 4, width, 8);
    });

    // Title
    ctx.font = 'bold 18px Arial';
    ctx.fillStyle = '#2c3e50';
    ctx.textAlign = 'left';
    ctx.fillText('ARCHITECTURAL FLOOR PLAN', 20, 30);
  }, [design, showMeasurements]);

  const render3DView = useCallback((ctx) => {
    const centerX = canvasRef.current.width / 2;
    const centerY = canvasRef.current.height / 2;

    // Sky
    const skyGradient = ctx.createLinearGradient(0, 0, 0, canvasRef.current.height * 0.6);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height * 0.6);

    // Ground
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, canvasRef.current.height * 0.6, canvasRef.current.width, canvasRef.current.height * 0.4);

    // Building
    const buildingWidth = 300;
    const buildingHeight = 250;
    const baseX = centerX - buildingWidth / 2;
    const baseY = centerY;

    ctx.fillStyle = '#F5DEB3';
    ctx.fillRect(baseX, baseY - buildingHeight, buildingWidth, buildingHeight);

    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - buildingHeight);
    ctx.lineTo(baseX + buildingWidth / 2, baseY - buildingHeight - 50);
    ctx.lineTo(baseX + buildingWidth, baseY - buildingHeight);
    ctx.closePath();
    ctx.fill();

    // Windows
    ctx.fillStyle = '#87CEEB';
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillRect(baseX + 30 + col * 70, baseY - 200 + row * 80, 40, 50);
      }
    }

    // Door
    ctx.fillStyle = '#654321';
    ctx.fillRect(baseX + buildingWidth / 2 - 30, baseY - 80, 60, 80);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.95)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 2000
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        borderBottom: '2px solid #00ff88',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{ margin: 0, color: '#00ff88' }}>
          🏗️ Architectural Visualization
        </h2>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: '2px solid #00ff88',
            color: '#00ff88',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>

      <div style={{
        background: '#1a1a2e',
        borderBottom: '1px solid #333',
        padding: '12px 24px',
        display: 'flex',
        gap: '12px'
      }}>
        <button
          onClick={() => setCurrentView('floorPlan')}
          style={{
            background: currentView === 'floorPlan' ? '#00ff88' : 'transparent',
            border: '2px solid #00ff88',
            color: currentView === 'floorPlan' ? '#000' : '#00ff88',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          📐 Floor Plan
        </button>
        <button
          onClick={() => setCurrentView('perspective')}
          style={{
            background: currentView === 'perspective' ? '#00ff88' : 'transparent',
            border: '2px solid #00ff88',
            color: currentView === 'perspective' ? '#000' : '#00ff88',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          🏠 3D View
        </button>
      </div>

      <div style={{
        flex: 1,
        background: '#0f0f1e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <canvas
          ref={canvasRef}
          width={1000}
          height={600}
          style={{
            background: '#ffffff',
            border: '3px solid #00ff88',
            borderRadius: '8px'
          }}
        />
      </div>
    </div>
  );
}

export default ArchitecturalVisualization;
