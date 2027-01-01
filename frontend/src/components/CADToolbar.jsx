/**
 * CADToolbar.jsx - Professional CAD Toolbar Component
 * Provides drawing tools, transformations, and utility functions
 */

import React from 'react';
import '../styles/ArchitecturalElements.css';

function CADToolbar({
  activeTool,
  onToolSelect,
  onWallDrawStart,
  onDoorAdd,
  onWindowAdd,
  onDimensionAdd,
  onTextAdd,
  onDeleteSelected,
  onUndo,
  onRedo,
  hasSelection,
  canUndo,
  canRedo
}) {
  const tools = [
    { id: 'select', icon: '🔍', label: 'Select', tooltip: 'Select entities' },
    { id: 'wall', icon: '█', label: 'Wall', tooltip: 'Draw wall' },
    { id: 'door', icon: '🚪', label: 'Door', tooltip: 'Add door' },
    { id: 'window', icon: '🪟', label: 'Window', tooltip: 'Add window' },
    { id: 'dimension', icon: '📏', label: 'Dimension', tooltip: 'Add dimension' },
    { id: 'text', icon: '𝑇', label: 'Text', tooltip: 'Add text' },
  ];

  const utilities = [
    { id: 'undo', icon: '↶', label: 'Undo', tooltip: 'Undo last action', disabled: !canUndo },
    { id: 'redo', icon: '↷', label: 'Redo', tooltip: 'Redo last action', disabled: !canRedo },
    { id: 'delete', icon: '🗑', label: 'Delete', tooltip: 'Delete selected', disabled: !hasSelection },
  ];

  const handleToolClick = (toolId) => {
    switch (toolId) {
      case 'wall':
        onWallDrawStart();
        break;
      case 'door':
        onDoorAdd();
        break;
      case 'window':
        onWindowAdd();
        break;
      case 'dimension':
        onDimensionAdd();
        break;
      case 'text':
        onTextAdd();
        break;
      case 'delete':
        onDeleteSelected();
        break;
      case 'undo':
        onUndo();
        break;
      case 'redo':
        onRedo();
        break;
      default:
        onToolSelect(toolId);
    }
  };

  return (
    <div className="cad-toolbar">
      {/* Drawing Tools */}
      <div className="cad-tool-group">
        {tools.map(tool => (
          <button
            key={tool.id}
            className={`cad-tool-btn ${activeTool === tool.id ? 'active' : ''}`}
            onClick={() => handleToolClick(tool.id)}
            title={tool.tooltip}
          >
            {tool.icon}
            <span className="cad-tool-tooltip">{tool.tooltip}</span>
          </button>
        ))}
      </div>

      {/* Utilities */}
      <div className="cad-tool-group">
        {utilities.map(util => (
          <button
            key={util.id}
            className={`cad-tool-btn ${util.disabled ? 'disabled' : ''}`}
            onClick={() => handleToolClick(util.id)}
            disabled={util.disabled}
            title={util.tooltip}
          >
            {util.icon}
            <span className="cad-tool-tooltip">{util.tooltip}</span>
          </button>
        ))}
      </div>

      {/* View Options */}
      <div className="cad-tool-group">
        <button
          className="cad-tool-btn"
          onClick={() => console.log('Zoom to fit')}
          title="Zoom to fit all entities"
        >
          🔲
          <span className="cad-tool-tooltip">Zoom Fit</span>
        </button>
        <button
          className="cad-tool-btn"
          onClick={() => console.log('Reset view')}
          title="Reset view to default"
        >
          ⟲
          <span className="cad-tool-tooltip">Reset View</span>
        </button>
        <button
          className="cad-tool-btn"
          onClick={() => console.log('Grid toggle')}
          title="Toggle grid display"
        >
          ⊞
          <span className="cad-tool-tooltip">Grid Toggle</span>
        </button>
      </div>

      {/* Export Options */}
      <div className="cad-tool-group">
        <button
          className="cad-tool-btn"
          onClick={() => console.log('Export DWG')}
          title="Export as DWG"
        >
          📥
          <span className="cad-tool-tooltip">Export DWG</span>
        </button>
        <button
          className="cad-tool-btn"
          onClick={() => console.log('Export PDF')}
          title="Export as PDF"
        >
          📄
          <span className="cad-tool-tooltip">Export PDF</span>
        </button>
      </div>
    </div>
  );
}

export default CADToolbar;
