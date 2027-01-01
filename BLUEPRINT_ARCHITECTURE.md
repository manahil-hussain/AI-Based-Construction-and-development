# AutoCAD-like Blueprint Architecture System

A professional CAD engine for React-based architectural applications. This system provides true AutoCAD-like functionality for creating, editing, and managing blueprint documents.

## 📦 Components & Utilities

### Core Utilities

1. **BlueprintEngine.js** (`/src/utils/BlueprintEngine.js`)
   - Main CAD engine class
   - Manages entities, layers, and transformations
   - Supports walls, doors, windows, dimensions, and text

2. **DimensioningSystem.js** (`/src/utils/DimensioningSystem.js`)
   - Professional dimensioning with imperial/metric formats
   - Automatic dimension placement and collision detection
   - Chain dimensions, aligned dimensions, ordinate dimensions

3. **LayerManagement.js** (`/src/utils/LayerManagement.js`)
   - AutoCAD-like layer system
   - Layer properties: visibility, lock, freeze, color, line type
   - Entity organization by layer

### React Components

1. **AutoCADEntities.jsx** (`/src/components/AutoCADEntities.jsx`)
   - SVG rendering of CAD entities
   - Wall, door, window, dimension, and text rendering

2. **LayersPanel.jsx** (`/src/components/LayersPanel.jsx`)
   - Layer management UI
   - Visibility and lock controls
   - Color picker for layer colors

3. **CADToolbar.jsx** (`/src/components/CADToolbar.jsx`)
   - Professional toolbar with drawing tools
   - Utilities: undo/redo, delete, zoom
   - Export options

### Styles

- **ArchitecturalElements.css** (`/src/styles/ArchitecturalElements.css`)
  - Professional CAD-like styling
  - Entity visualization styles
  - Layer panel and toolbar theming

## 🚀 Quick Start Integration

### 1. Basic Setup

```javascript
import BlueprintEngine from './utils/BlueprintEngine';
import LayerManagement from './utils/LayerManagement';
import DimensioningSystem from './utils/DimensioningSystem';

// Initialize the engines
const blueprint = new BlueprintEngine(30, 60, 6); // width, length, scale
const layerMgr = new LayerManagement();
const dimensioning = new DimensioningSystem(6);
```

### 2. Add Walls

```javascript
// Add wall from point (50, 50) to (50, 200) with thickness 8px
blueprint.addWall(50, 50, 50, 200, 8);

// Add another wall
blueprint.addWall(50, 200, 200, 200, 8);
```

### 3. Add Doors and Windows

```javascript
// Add door at (50, 50) with 30px width
blueprint.addDoor(50, 50, 30, 'vertical', 'swing');

// Add window at (150, 50) with 40px width
blueprint.addWindow(150, 50, 40, 'horizontal');
```

### 4. Add Dimensions

```javascript
// Simple dimension between two points
blueprint.addDimension(50, 50, 50, 200, 20, "150'");

// Auto-dimension a room
const roomDims = dimensioning.autoRoomDimensions(50, 50, 150, 200);
roomDims.forEach(dim => blueprint.addEntity({
  type: 'dimension',
  ...dim,
  layer: 'A-ANNO-DIMS'
}));
```

### 5. Layer Management

```javascript
// Set active layer
layerMgr.setActiveLayer('A-WALL');

// Toggle layer visibility
layerMgr.toggleLayerVisibility('A-WALL');

// Change layer color
layerMgr.setLayerColor('A-WALL', '#ffffff');

// Lock/unlock layer
layerMgr.toggleLayerLock('A-WALL');
```

## 📊 Using in BlueprintCanvas

### Integration Example

```javascript
import BlueprintEngine from '../utils/BlueprintEngine';
import DimensioningSystem from '../utils/DimensioningSystem';
import LayerManagement from '../utils/LayerManagement';
import AutoCADEntities from './AutoCADEntities';
import LayersPanel from './LayersPanel';
import CADToolbar from './CADToolbar';

function EnhancedBlueprintCanvas() {
  const [blueprint] = useState(() => new BlueprintEngine(30, 60, 6));
  const [layerMgr] = useState(() => new LayerManagement());
  const [activeTool, setActiveTool] = useState('select');
  const [selectedEntity, setSelectedEntity] = useState(null);

  const handleWallDraw = (x1, y1, x2, y2) => {
    blueprint.addWall(x1, y1, x2, y2, 8);
  };

  const handleDeleteSelected = () => {
    if (selectedEntity) {
      blueprint.deleteEntity(selectedEntity.id);
      setSelectedEntity(null);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr 300px', gap: '16px' }}>
      {/* Left Panel: Layers */}
      <LayersPanel
        layers={layerMgr.layers}
        activeLayer={layerMgr.activeLayer}
        onLayerSelect={(name) => layerMgr.setActiveLayer(name)}
        onLayerVisibilityToggle={(name) => layerMgr.toggleLayerVisibility(name)}
        onLayerLockToggle={(name) => layerMgr.toggleLayerLock(name)}
        onLayerColorChange={(name, color) => layerMgr.setLayerColor(name, color)}
      />

      {/* Center: Canvas */}
      <div className="cad-canvas">
        <CADToolbar
          activeTool={activeTool}
          onToolSelect={setActiveTool}
          onWallDrawStart={() => console.log('Start wall drawing')}
          onDoorAdd={() => console.log('Add door')}
          onWindowAdd={() => console.log('Add window')}
          onDimensionAdd={() => console.log('Add dimension')}
          onTextAdd={() => console.log('Add text')}
          onDeleteSelected={handleDeleteSelected}
          onUndo={() => console.log('Undo')}
          onRedo={() => console.log('Redo')}
          hasSelection={!!selectedEntity}
          canUndo={true}
          canRedo={false}
        />

        <svg width="800" height="600" style={{ border: '1px solid var(--border-light)' }}>
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <AutoCADEntities
            entities={blueprint.entities}
            scale={blueprint.scale}
            layers={layerMgr.layers}
          />
        </svg>
      </div>

      {/* Right Panel: Properties */}
      <div className="properties-panel">
        <h3 style={{ margin: '0 0 12px 0' }}>📋 Properties</h3>
        {selectedEntity ? (
          <>
            <div className="property-field">
              <span className="property-label">Entity Type</span>
              <span className="property-value">{selectedEntity.type}</span>
            </div>
            <div className="property-field">
              <span className="property-label">Layer</span>
              <span className="property-value">{selectedEntity.layer}</span>
            </div>
            <div className="property-field">
              <span className="property-label">ID</span>
              <span className="property-value" style={{ fontSize: '0.7rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedEntity.id}
              </span>
            </div>
          </>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Select an entity to view its properties
          </p>
        )}
      </div>
    </div>
  );
}
```

## 📐 API Reference

### BlueprintEngine

```javascript
// Constructor
new BlueprintEngine(plotWidth, plotLength, scale = 6)

// Adding entities
addWall(x1, y1, x2, y2, thickness)
addDoor(x, y, width, orientation, doorType)
addWindow(x, y, width, orientation)
addText(x, y, text, fontSize, layer)
addDimension(x1, y1, x2, y2, offset, label)

// Entity management
deleteEntity(entityId)
moveEntity(entityId, dx, dy)
getEntitiesByLayer(layerName)

// Export/Import
exportJSON()
importJSON(data)
getStatistics()
```

### DimensioningSystem

```javascript
// Constructor
new DimensioningSystem(scale = 6)

// Dimensioning
createDimension(x1, y1, x2, y2, options)
createChainDimensions(points, options)
createAlignedDimension(x1, y1, x2, y2, offset)
autoRoomDimensions(x, y, width, height, options)
createAreaAnnotation(x, y, width, height)

// Angular dimensions
createAngularDimension(x1, y1, x2, y2, x3, y3, radius)

// Scale indicator
createScaleIndicator(x, y, length, scaleRatio)
```

### LayerManagement

```javascript
// Constructor
new LayerManagement()

// Layer operations
createLayer({name, color, lineType, lineWeight, ...})
getLayer(name)
getAllLayers()
deleteLayer(name)
setActiveLayer(name)
getActiveLayer()

// Visibility & Lock
toggleLayerVisibility(name)
setLayerVisibility(name, visible)
toggleLayerLock(name)
toggleLayerFreeze(name)

// Properties
setLayerColor(name, color)
setLayerLineType(name, lineType)
setLayerLineWeight(name, lineWeight)

// Layer utilities
isolateLayer(name)
showAllLayers()
hideAllLayersExcept(names)
exportLayers()
importLayers(layersData)
```

## 🎨 Styling & Theming

The system uses CSS variables from the main theme:

```css
--accent-cyan: #ffffff        /* Walls, primary elements */
--accent-blue: #aeaeb2        /* Doors */
--accent-purple: #e5e5ea      /* Windows */
--accent-rose: #ff3b30        /* Warnings/Delete */
--accent-amber: #3a3a3c       /* Utilities */

--text-primary: #f2f2f7
--text-secondary: #a2a2a7
--text-muted: #636366
```

Customize entity colors by modifying layer colors:

```javascript
layerMgr.setLayerColor('A-WALL', '#ff0000'); // Red walls
layerMgr.setLayerColor('A-DOOR', '#00ff00'); // Green doors
```

## 🔧 Advanced Usage

### Custom Entity Types

```javascript
blueprint.addEntity({
  type: 'furniture',
  x: 100,
  y: 100,
  width: 50,
  height: 80,
  layer: '0',
  name: 'Bed',
  rotation: 0
});
```

### Batch Operations

```javascript
// Add multiple walls
const points = [[50,50], [200,50], [200,200], [50,200], [50,50]];
for (let i = 0; i < points.length - 1; i++) {
  const [x1, y1] = points[i];
  const [x2, y2] = points[i+1];
  blueprint.addWall(x1, y1, x2, y2, 8);
}
```

### Data Persistence

```javascript
// Export blueprint
const json = blueprint.exportJSON();
localStorage.setItem('blueprint', JSON.stringify(json));

// Import blueprint
const saved = localStorage.getItem('blueprint');
if (saved) {
  const data = JSON.parse(saved);
  blueprint.importJSON(data);
}
```

## 📝 Notes

- Coordinates are in SVG pixels (scale: 1 pixel = 1/6 foot by default)
- Entity IDs are auto-generated but can be custom
- Layers follow AutoCAD naming conventions (A-WALL, A-DOOR, etc.)
- All transformations snap to grid by default (12px = 1 foot)

## 🐛 Troubleshooting

### Entities not visible?
- Check layer visibility: `layerMgr.toggleLayerVisibility(layer)`
- Verify layer is not frozen: `layerMgr.toggleLayerFreeze(layer)`
- Check SVG bounds and scale

### Dimensions not appearing?
- Ensure 'A-ANNO-DIMS' layer is visible
- Verify scale ratio is correct
- Check offset values for collision

### Performance issues?
- Use layer freezing to hide unused layers
- Batch entity additions
- Limit text annotations
