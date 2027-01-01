/**
 * IMPLEMENTATION EXAMPLE: EnhancedBlueprintCanvas.jsx
 * This example shows how to integrate the AutoCAD-like architecture system
 * into your existing BlueprintCanvas component.
 * 
 * Implementation Steps:
 * 1. Import the new utilities and components
 * 2. Initialize engines in useState hooks
 * 3. Add layer panel and CAD toolbar to your UI
 * 4. Render entities using AutoCADEntities component
 * 5. Implement tool event handlers
 */

import React, { useState, useEffect, useRef } from 'react';
import BlueprintEngine from '../utils/BlueprintEngine';
import LayerManagement from '../utils/LayerManagement';
import DimensioningSystem from '../utils/DimensioningSystem';
import AutoCADEntities from './AutoCADEntities';
import LayersPanel from './LayersPanel';
import CADToolbar from './CADToolbar';
import '../styles/ArchitecturalElements.css';

/**
 * EXAMPLE: Enhanced Blueprint Canvas with Full CAD Support
 * 
 * This component demonstrates how to use the blueprint architecture system
 * Replace your existing BlueprintCanvas implementation or use alongside it.
 */
function EnhancedBlueprintCanvas() {
  // ===== ENGINE INITIALIZATION =====
  const [blueprint] = useState(() => new BlueprintEngine(30, 60, 6)); // width, length, scale
  const [layerMgr] = useState(() => new LayerManagement());
  const [dimensioning] = useState(() => new DimensioningSystem(6));

  // ===== UI STATE =====
  const [activeTool, setActiveTool] = useState('select');
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [drawingStart, setDrawingStart] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const svgRef = useRef(null);
  const canvasRef = useRef(null);

  // ===== SAVE STATE TO HISTORY =====
  const saveToHistory = () => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(blueprint.exportJSON())));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  // ===== UNDO/REDO HANDLERS =====
  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      blueprint.importJSON(history[newIndex]);
      setHistoryIndex(newIndex);
      setSelectedEntity(null);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      blueprint.importJSON(history[newIndex]);
      setHistoryIndex(newIndex);
      setSelectedEntity(null);
    }
  };

  // ===== TOOL HANDLERS =====

  const handleWallDraw = () => {
    setActiveTool('wall');
  };

  const handleWallClick = (e) => {
    if (activeTool !== 'wall') return;

    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!drawingStart) {
      setDrawingStart({ x, y });
    } else {
      // Add wall
      blueprint.addWall(drawingStart.x, drawingStart.y, x, y, 8);
      saveToHistory();
      setDrawingStart(null);
      setActiveTool('select');
    }
  };

  const handleDoorAdd = () => {
    if (selectedEntity && selectedEntity.type === 'wall') {
      const { x1, y1, x2, y2 } = selectedEntity;
      const centerX = (x1 + x2) / 2;
      const centerY = (y1 + y2) / 2;
      blueprint.addDoor(centerX, centerY, 30, 'horizontal', 'swing');
      saveToHistory();
      setActiveTool('select');
    } else {
      alert('Select a wall first to add a door');
    }
  };

  const handleWindowAdd = () => {
    if (selectedEntity && selectedEntity.type === 'wall') {
      const { x1, y1, x2, y2 } = selectedEntity;
      const centerX = (x1 + x2) / 2;
      const centerY = (y1 + y2) / 2;
      blueprint.addWindow(centerX, centerY, 40, 'horizontal');
      saveToHistory();
      setActiveTool('select');
    } else {
      alert('Select a wall first to add a window');
    }
  };

  const handleDimensionAdd = () => {
    if (selectedEntity && selectedEntity.type === 'wall') {
      const { x1, y1, x2, y2 } = selectedEntity;
      blueprint.addDimension(x1, y1, x2, y2, 20);
      saveToHistory();
      setActiveTool('select');
    } else {
      alert('Select a wall to dimension');
    }
  };

  const handleTextAdd = () => {
    const text = prompt('Enter text:', 'Room Label');
    if (text) {
      blueprint.addText(100, 100, text, 12, 'A-ANNO-TEXT');
      saveToHistory();
    }
  };

  const handleDeleteSelected = () => {
    if (selectedEntity) {
      blueprint.deleteEntity(selectedEntity.id);
      saveToHistory();
      setSelectedEntity(null);
    }
  };

  const handleSvgClick = (e) => {
    if (activeTool === 'wall') {
      handleWallClick(e);
    } else if (activeTool === 'select') {
      // Entity selection logic
      const svg = svgRef.current;
      if (!svg) return;

      const rect = svg.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Find entity at click position (simplified)
      const entity = blueprint.entities.find(ent => {
        if (ent.type === 'wall') {
          const dx = ent.x2 - ent.x1;
          const dy = ent.y2 - ent.y1;
          const dist = Math.abs(
            (dy * x - dx * y + ent.x2 * ent.y1 - ent.y2 * ent.x1) /
            Math.sqrt(dx * dx + dy * dy)
          );
          return dist < 10;
        }
        return false;
      });

      setSelectedEntity(entity || null);
    }
  };

  const handleLayerSelect = (layerName) => {
    layerMgr.setActiveLayer(layerName);
  };

  const handleLayerVisibilityToggle = (layerName) => {
    layerMgr.toggleLayerVisibility(layerName);
  };

  const handleLayerLockToggle = (layerName) => {
    layerMgr.toggleLayerLock(layerName);
  };

  const handleLayerColorChange = (layerName, color) => {
    layerMgr.setLayerColor(layerName, color);
  };

  // ===== INITIALIZE WITH SAMPLE GEOMETRY =====
  useEffect(() => {
    // Add sample walls
    blueprint.addWall(50, 50, 250, 50, 8);      // Top
    blueprint.addWall(250, 50, 250, 300, 8);    // Right
    blueprint.addWall(250, 300, 50, 300, 8);    // Bottom
    blueprint.addWall(50, 300, 50, 50, 8);      // Left

    // Add sample door
    blueprint.addDoor(150, 50, 30, 'horizontal', 'swing');

    // Add sample window
    blueprint.addWindow(250, 150, 40, 'vertical');

    // Add dimensions
    blueprint.addDimension(50, 40, 250, 40, 15, "200'");
    blueprint.addDimension(260, 50, 260, 300, 15, "250'");

    // Add text annotation
    blueprint.addText(150, 175, 'Living Room', 14, 'A-ANNO-TEXT');

    // Save initial state to history
    setHistory([JSON.parse(JSON.stringify(blueprint.exportJSON()))]);
    setHistoryIndex(0);
  }, []);

  // ===== RENDER =====
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '280px 1fr 280px',
      gap: '16px',
      height: '100%',
      padding: '16px',
      background: 'var(--bg-primary)'
    }}>
      {/* LEFT PANEL: LAYERS */}
      <LayersPanel
        layers={layerMgr.layers}
        activeLayer={layerMgr.activeLayer}
        onLayerSelect={handleLayerSelect}
        onLayerVisibilityToggle={handleLayerVisibilityToggle}
        onLayerLockToggle={handleLayerLockToggle}
        onLayerColorChange={handleLayerColorChange}
      />

      {/* CENTER: CANVAS */}
      <div ref={canvasRef} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {/* Toolbar */}
        <CADToolbar
          activeTool={activeTool}
          onToolSelect={setActiveTool}
          onWallDrawStart={handleWallDraw}
          onDoorAdd={handleDoorAdd}
          onWindowAdd={handleWindowAdd}
          onDimensionAdd={handleDimensionAdd}
          onTextAdd={handleTextAdd}
          onDeleteSelected={handleDeleteSelected}
          onUndo={handleUndo}
          onRedo={handleRedo}
          hasSelection={!!selectedEntity}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
        />

        {/* SVG Canvas */}
        <div className="cad-canvas" style={{ flex: 1, overflow: 'auto' }}>
          <svg
            ref={svgRef}
            width="1000"
            height="600"
            viewBox="0 0 1000 600"
            style={{
              backgroundColor: 'rgba(10, 10, 10, 0.5)',
              border: '1px solid var(--border-light)',
              cursor: activeTool === 'wall' && drawingStart ? 'crosshair' : 'default'
            }}
            onClick={handleSvgClick}
          >
            {/* Blueprint Grid */}
            <defs>
              <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
              </pattern>
              <filter id="entity-glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Grid Background */}
            <rect width="1000" height="600" fill="url(#grid)" />

            {/* Render all CAD entities */}
            <AutoCADEntities
              entities={blueprint.entities}
              scale={blueprint.scale}
              layers={layerMgr.layers}
            />

            {/* Draw preview line when drawing wall */}
            {isDrawing && drawingStart && (
              <line
                x1={drawingStart.x}
                y1={drawingStart.y}
                x2={drawingStart.x}
                y2={drawingStart.y}
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}

            {/* Selection highlight */}
            {selectedEntity && selectedEntity.type === 'wall' && (
              <>
                <line
                  x1={selectedEntity.x1}
                  y1={selectedEntity.y1}
                  x2={selectedEntity.x2}
                  y2={selectedEntity.y2}
                  stroke="#ffffff"
                  strokeWidth="4"
                  opacity="0.3"
                  filter="url(#entity-glow)"
                />
              </>
            )}
          </svg>
        </div>

        {/* Status Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 12px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-light)',
          borderRadius: '4px',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}>
          <span>
            Entities: {blueprint.entities.length} | 
            Walls: {blueprint.countElements().walls} | 
            Doors: {blueprint.countElements().doors} | 
            Windows: {blueprint.countElements().windows}
          </span>
          <span>
            {activeTool.toUpperCase()} | 
            Layer: {layerMgr.activeLayer}
          </span>
        </div>
      </div>

      {/* RIGHT PANEL: PROPERTIES */}
      <div className="properties-panel">
        <h3 style={{ margin: '0 0 12px 0', fontSize: '0.9rem' }}>📋 Properties</h3>

        {selectedEntity ? (
          <>
            <div className="property-field">
              <span className="property-label">Type</span>
              <span className="property-value">
                {selectedEntity.type.toUpperCase()}
              </span>
            </div>

            <div className="property-field">
              <span className="property-label">Layer</span>
              <span className="property-value">{selectedEntity.layer}</span>
            </div>

            {selectedEntity.type === 'wall' && (
              <>
                <div className="property-field">
                  <span className="property-label">Length</span>
                  <span className="property-value">
                    {(selectedEntity.length / 6).toFixed(1)}'
                  </span>
                </div>
                <div className="property-field">
                  <span className="property-label">Thickness</span>
                  <span className="property-value">
                    {selectedEntity.thickness}px
                  </span>
                </div>
              </>
            )}

            <div className="property-field">
              <span className="property-label">ID</span>
              <span className="property-value" style={{ fontSize: '0.65rem' }}>
                {selectedEntity.id.substring(0, 16)}...
              </span>
            </div>

            <button
              onClick={handleDeleteSelected}
              style={{
                width: '100%',
                padding: '8px',
                background: 'var(--accent-rose)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                marginTop: '12px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.opacity = '0.8'}
              onMouseLeave={(e) => e.target.style.opacity = '1'}
            >
              🗑 Delete
            </button>
          </>
        ) : (
          <p style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            textAlign: 'center'
          }}>
            ✓ Select an entity to view properties
          </p>
        )}

        {/* Statistics */}
        <div style={{
          marginTop: '16px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-light)',
          fontSize: '0.7rem',
          color: 'var(--text-muted)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>Layers</div>
              {layerMgr.getStatistics().totalLayers}
            </div>
            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>Entities</div>
              {blueprint.getStatistics().totalEntities}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnhancedBlueprintCanvas;

/**
 * USAGE IN YOUR APP:
 * 
 * In App.js, replace the BlueprintCanvas import with:
 * 
 * import EnhancedBlueprintCanvas from './components/EnhancedBlueprintCanvas';
 * 
 * Then use it in your layout:
 * {activeTab === 'blueprint' && <EnhancedBlueprintCanvas />}
 */
