/**
 * AutoCADEntities.jsx - Renders AutoCAD-like entities on SVG canvas
 * Includes walls, doors, windows, dimensions, and annotations
 */

import React from 'react';

export const AutoCADEntities = ({ entities, scale, layers }) => {
  // Render wall with thickness
  const renderWall = (wall) => {
    const dx = wall.x2 - wall.x1;
    const dy = wall.y2 - wall.y1;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const length = Math.sqrt(dx * dx + dy * dy);

    return (
      <g key={wall.id} data-entity-id={wall.id} className="cad-entity wall">
        <rect
          x={wall.x1}
          y={wall.y1 - wall.thickness / 2}
          width={length}
          height={wall.thickness}
          fill={layers.get(wall.layer)?.color || '#ffffff'}
          stroke={layers.get(wall.layer)?.color || '#ffffff'}
          strokeWidth="0.5"
          transform={`rotate(${angle} ${wall.x1} ${wall.y1})`}
          className="wall-rect"
        />
      </g>
    );
  };

  // Render door
  const renderDoor = (door) => {
    const doorWidth = door.width;
    const doorThickness = 4;

    return (
      <g key={door.id} data-entity-id={door.id} className="cad-entity door">
        {/* Door frame */}
        <rect
          x={door.x}
          y={door.y}
          width={doorWidth}
          height={doorThickness}
          fill="none"
          stroke={layers.get(door.layer)?.color || '#ffeb99'}
          strokeWidth="1"
        />

        {/* Door swing arc */}
        {door.doorType === 'swing' && (
          <path
            d={`M ${door.x + doorThickness / 2} ${door.y + doorThickness / 2} A ${doorWidth - doorThickness} ${doorWidth - doorThickness} 0 0 1 ${door.x + doorWidth} ${door.y + doorThickness / 2}`}
            fill="none"
            stroke={layers.get(door.layer)?.color || '#ffeb99'}
            strokeWidth="1.5"
            opacity="0.7"
          />
        )}

        {/* Door label */}
        <text
          x={door.x + doorWidth / 2}
          y={door.y - 6}
          fontSize="10"
          fill={layers.get(door.layer)?.color || '#ffeb99'}
          textAnchor="middle"
          className="entity-label"
        >
          🚪
        </text>
      </g>
    );
  };

  // Render window
  const renderWindow = (window) => {
    const windowWidth = window.width;
    const windowThickness = 3;

    return (
      <g key={window.id} data-entity-id={window.id} className="cad-entity window">
        {/* Window frame */}
        <rect
          x={window.x}
          y={window.y}
          width={windowWidth}
          height={windowThickness}
          fill="none"
          stroke={layers.get(window.layer)?.color || '#87ceeb'}
          strokeWidth="1"
        />

        {/* Window panes */}
        <line
          x1={window.x + windowWidth / 2}
          y1={window.y}
          x2={window.x + windowWidth / 2}
          y2={window.y + windowThickness}
          stroke={layers.get(window.layer)?.color || '#87ceeb'}
          strokeWidth="0.5"
        />

        {/* Window label */}
        <text
          x={window.x + windowWidth / 2}
          y={window.y - 6}
          fontSize="10"
          fill={layers.get(window.layer)?.color || '#87ceeb'}
          textAnchor="middle"
          className="entity-label"
        >
          🪟
        </text>
      </g>
    );
  };

  // Render dimension line
  const renderDimension = (dim) => {
    const dx = dim.x2 - dim.x1;
    const dy = dim.y2 - dim.y1;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Calculate perpendicular direction for offset
    const perpX = -dy / distance;
    const perpY = dx / distance;

    const offsetX1 = dim.x1 + perpX * dim.offset;
    const offsetY1 = dim.y1 + perpY * dim.offset;
    const offsetX2 = dim.x2 + perpX * dim.offset;
    const offsetY2 = dim.y2 + perpY * dim.offset;

    return (
      <g key={dim.id} data-entity-id={dim.id} className="cad-entity dimension">
        {/* Extension lines */}
        <line
          x1={dim.x1}
          y1={dim.y1}
          x2={offsetX1}
          y2={offsetY1}
          stroke={layers.get(dim.layer)?.color || '#ffd700'}
          strokeWidth="0.75"
          strokeDasharray="2 2"
        />
        <line
          x1={dim.x2}
          y1={dim.y2}
          x2={offsetX2}
          y2={offsetY2}
          stroke={layers.get(dim.layer)?.color || '#ffd700'}
          strokeWidth="0.75"
          strokeDasharray="2 2"
        />

        {/* Dimension line */}
        <line
          x1={offsetX1}
          y1={offsetY1}
          x2={offsetX2}
          y2={offsetY2}
          stroke={layers.get(dim.layer)?.color || '#ffd700'}
          strokeWidth="1"
        />

        {/* Arrowheads */}
        <polygon
          points={`${offsetX1},${offsetY1} ${offsetX1 - 4},${offsetY1 - 2} ${offsetX1 - 4},${offsetY1 + 2}`}
          fill={layers.get(dim.layer)?.color || '#ffd700'}
        />
        <polygon
          points={`${offsetX2},${offsetY2} ${offsetX2 + 4},${offsetY2 - 2} ${offsetX2 + 4},${offsetY2 + 2}`}
          fill={layers.get(dim.layer)?.color || '#ffd700'}
        />

        {/* Dimension label */}
        <text
          x={(offsetX1 + offsetX2) / 2}
          y={(offsetY1 + offsetY2) / 2 - 6}
          fontSize="11"
          fill={layers.get(dim.layer)?.color || '#ffd700'}
          textAnchor="middle"
          fontWeight="bold"
          fontFamily="JetBrains Mono"
          className="dimension-text"
        >
          {dim.label}
        </text>
      </g>
    );
  };

  // Render text annotation
  const renderText = (text) => {
    return (
      <text
        key={text.id}
        data-entity-id={text.id}
        x={text.x}
        y={text.y}
        fontSize={text.fontSize}
        fill={layers.get(text.layer)?.color || '#a2a2a7'}
        className="cad-text"
      >
        {text.text}
      </text>
    );
  };

  // Main render function
  const renderEntity = (entity) => {
    if (!entity) return null;

    const layer = layers.get(entity.layer);
    if (layer && !layer.visible) return null;

    switch (entity.type) {
      case 'wall':
        return renderWall(entity);
      case 'door':
        return renderDoor(entity);
      case 'window':
        return renderWindow(entity);
      case 'dimension':
        return renderDimension(entity);
      case 'text':
        return renderText(entity);
      default:
        return null;
    }
  };

  return (
    <g className="cad-entities">
      {entities.map(renderEntity)}
    </g>
  );
};

export default AutoCADEntities;
