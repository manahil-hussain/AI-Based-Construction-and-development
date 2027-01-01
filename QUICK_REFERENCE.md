# ⚡ Quick Reference Card

## 🚀 Get Started in 2 Minutes

```javascript
// 1. Import
import BlueprintEngine from './utils/BlueprintEngine';
import LayerManagement from './utils/LayerManagement';
import DimensioningSystem from './utils/DimensioningSystem';

// 2. Initialize
const blueprint = new BlueprintEngine(30, 60, 6);  // width, length, scale
const layers = new LayerManagement();
const dims = new DimensioningSystem(6);

// 3. Add geometry
blueprint.addWall(50, 50, 250, 50, 8);
blueprint.addDoor(150, 50, 30, 'horizontal', 'swing');
blueprint.addWindow(250, 100, 40, 'vertical');
blueprint.addDimension(50, 40, 250, 40, 15, "200'");

// Done! 🎉
```

---

## 📚 Common Operations

### Walls
```javascript
blueprint.addWall(x1, y1, x2, y2, thickness)
blueprint.getTotalWallLength()  // Returns pixels
```

### Doors
```javascript
blueprint.addDoor(x, y, width, orientation, doorType)
// orientation: 'horizontal' | 'vertical'
// doorType: 'swing' | 'sliding' | 'bifold'
```

### Windows
```javascript
blueprint.addWindow(x, y, width, orientation)
// orientation: 'horizontal' | 'vertical'
```

### Dimensions
```javascript
blueprint.addDimension(x1, y1, x2, y2, offset, label)
// Returns dimension entity

// Or use dimensioning system
dims.autoRoomDimensions(x, y, width, height)
dims.createChainDimensions([[x1,y1], [x2,y2], ...])
dims.createAngularDimension(x1, y1, x2, y2, x3, y3, radius)
dims.createAreaAnnotation(x, y, width, height)
```

### Text
```javascript
blueprint.addText(x, y, text, fontSize, layer)
```

---

## 🎨 Layers

### Active Layer
```javascript
layers.setActiveLayer('A-WALL')
layers.getActiveLayer()  // Returns layer object
```

### Visibility
```javascript
layers.toggleLayerVisibility('A-WALL')
layers.setLayerVisibility('A-WALL', true)
layers.showAllLayers()
layers.hideAllLayersExcept(['A-WALL', 'A-DOOR'])
layers.isolateLayer('A-WALL')  // Show only this layer
```

### Lock
```javascript
layers.toggleLayerLock('A-WALL')
layers.toggleLayerFreeze('A-WALL')  // Lock + hide
```

### Colors & Styles
```javascript
layers.setLayerColor('A-WALL', '#ff0000')
layers.setLayerLineType('A-WALL', 'dashed')
layers.setLayerLineWeight('A-WALL', 2.5)
```

### Create Layer
```javascript
layers.createLayer({
  name: 'A-FURNITURE',
  color: '#8b4513',
  lineType: 'continuous',
  lineWeight: 1,
  description: 'Furniture'
})
```

### Get All Layers
```javascript
layers.getAllLayers()
layers.getLayer('A-WALL')
layers.exportLayers()  // Returns JSON
```

---

## 🔄 Entity Management

### Add Entity
```javascript
blueprint.addEntity({
  type: 'wall',
  x1: 50, y1: 50, x2: 250, y2: 50,
  thickness: 8,
  layer: 'A-WALL'
})
```

### Delete Entity
```javascript
blueprint.deleteEntity(entityId)
```

### Move Entity
```javascript
blueprint.moveEntity(entityId, dx, dy)  // delta x, delta y
```

### Get Entities
```javascript
blueprint.entities  // All entities
blueprint.getEntitiesByLayer('A-WALL')
blueprint.countElements()  // { doors, windows, walls }
```

---

## 📊 Data Management

### Export
```javascript
const json = blueprint.exportJSON()
localStorage.setItem('blueprint', JSON.stringify(json))

// Export layers too
const layerJson = layers.exportLayers()
```

### Import
```javascript
const saved = JSON.parse(localStorage.getItem('blueprint'))
blueprint.importJSON(saved)

layers.importLayers(layerJson)
```

### Statistics
```javascript
blueprint.getStatistics()
// { totalEntities, entityByType, entityByLayer }

blueprint.getTotalWallLength()
blueprint.countElements()

layers.getStatistics()
// { totalLayers, visibleLayers, frozenLayers, ... }
```

---

## 🖼️ React Components

### AutoCADEntities
```jsx
<AutoCADEntities
  entities={blueprint.entities}
  scale={6}
  layers={layers.layers}
/>
```

### LayersPanel
```jsx
<LayersPanel
  layers={layers.layers}
  activeLayer={layers.activeLayer}
  onLayerSelect={(name) => layers.setActiveLayer(name)}
  onLayerVisibilityToggle={(name) => layers.toggleLayerVisibility(name)}
  onLayerLockToggle={(name) => layers.toggleLayerLock(name)}
  onLayerColorChange={(name, color) => layers.setLayerColor(name, color)}
/>
```

### CADToolbar
```jsx
<CADToolbar
  activeTool={activeTool}
  onToolSelect={setActiveTool}
  onWallDrawStart={() => setActiveTool('wall')}
  onDoorAdd={handleDoorAdd}
  onWindowAdd={handleWindowAdd}
  onDimensionAdd={handleDimensionAdd}
  onTextAdd={handleTextAdd}
  onDeleteSelected={handleDelete}
  onUndo={handleUndo}
  onRedo={handleRedo}
  hasSelection={!!selectedEntity}
  canUndo={history.length > 0}
  canRedo={canRedo}
/>
```

---

## 🎯 Snippets

### Full Setup in Component
```jsx
function MyBlueprint() {
  const [blueprint] = useState(() => new BlueprintEngine(30, 60, 6));
  const [layers] = useState(() => new LayerManagement());
  const [activeTool, setActiveTool] = useState('select');
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 280px' }}>
      <LayersPanel layers={layers.layers} activeLayer={layers.activeLayer} {...} />
      <div>
        <CADToolbar activeTool={activeTool} {...} />
        <svg>
          <AutoCADEntities entities={blueprint.entities} layers={layers.layers} />
        </svg>
      </div>
      <div>Selected: {selected?.type}</div>
    </div>
  );
}
```

### Add Wall from Two Clicks
```javascript
let start = null;

const handleCanvasClick = (e) => {
  const { x, y } = getSVGCoords(e);
  
  if (!start) {
    start = { x, y };
  } else {
    blueprint.addWall(start.x, start.y, x, y, 8);
    start = null;
  }
};
```

### Select Entity
```javascript
const handleEntityClick = (e) => {
  const svg = svgRef.current;
  const rect = svg.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const entity = blueprint.entities.find(ent => {
    if (ent.type === 'wall') {
      // Check if click is near wall
      const dist = pointToLineDistance(x, y, ent);
      return dist < 10;
    }
    return false;
  });
  
  setSelected(entity);
};
```

### Undo/Redo Pattern
```javascript
const [history, setHistory] = useState([]);
const [index, setIndex] = useState(-1);

const save = () => {
  const newHistory = history.slice(0, index + 1);
  newHistory.push(JSON.parse(JSON.stringify(blueprint.exportJSON())));
  setHistory(newHistory);
  setIndex(newHistory.length - 1);
};

const undo = () => {
  if (index > 0) {
    blueprint.importJSON(history[index - 1]);
    setIndex(index - 1);
  }
};

const redo = () => {
  if (index < history.length - 1) {
    blueprint.importJSON(history[index + 1]);
    setIndex(index + 1);
  }
};
```

---

## 📐 Dimensioning Examples

### Imperial Format
```javascript
// Automatically formats as: 15'-6"
dims.createDimension(50, 50, 250, 50, 20, null, {
  format: 'imperial',
  precision: 1
})
```

### Metric Format
```javascript
// Automatically formats as: 4.57m
dims.createDimension(50, 50, 250, 50, 20, null, {
  format: 'metric',
  precision: 2
})
```

### Room Dimensions
```javascript
// Auto-dims all 4 sides of a room
dims.autoRoomDimensions(50, 50, 150, 200, {
  offset: 30,
  format: 'imperial'
})
```

---

## 🎨 CSS Classes

### Entity Styling
```css
.cad-entity.wall { /* Wall styling */ }
.cad-entity.door { /* Door styling */ }
.cad-entity.window { /* Window styling */ }
.cad-entity.dimension { /* Dimension styling */ }
.cad-entity.selected { /* Selected highlight */ }
```

### Panel Styling
```css
.layers-panel { /* Layer panel */ }
.layer-item { /* Individual layer */ }
.properties-panel { /* Properties panel */ }
.cad-toolbar { /* Toolbar */ }
```

---

## 🐛 Debugging

### Log Everything
```javascript
console.log('All entities:', blueprint.entities);
console.log('Layer status:', layers.getStatistics());
console.log('Export:', JSON.stringify(blueprint.exportJSON()));
```

### Check Specific Layer
```javascript
const layer = layers.getLayer('A-WALL');
console.log({
  visible: layer.visible,
  locked: layer.locked,
  color: layer.color,
  entities: layer.entities.length
});
```

---

## ⚡ Performance Tips

```javascript
// ✅ Good: Batch operations
const walls = [
  [50, 50, 250, 50],
  [250, 50, 250, 300],
  [250, 300, 50, 300]
];
walls.forEach(([x1, y1, x2, y2]) => blueprint.addWall(x1, y1, x2, y2, 8));

// ❌ Slow: Individual saves
walls.forEach(w => blueprint.addWall(w.x1, w.y1, w.x2, w.y2, 8));
// Each triggers re-render

// ✅ Good: Freeze unused layers
layers.toggleLayerFreeze('A-GLUE');

// ✅ Good: Limit text annotations
if (blueprint.getEntitiesByLayer('A-ANNO-TEXT').length > 50) {
  layers.setLayerVisibility('A-ANNO-TEXT', false);
}
```

---

## 🔑 Keyboard Shortcuts (To Add)

```javascript
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'z') undo();
    if (e.key === 'y') redo();
    if (e.key === 's') exportBlueprint();
  }
  if (e.key === 'Delete') deleteSelected();
  if (e.key === 'w') setActiveTool('wall');
  if (e.key === 'd') setActiveTool('door');
  if (e.key === 'e') setActiveTool('window');
  if (e.key === 'r') setActiveTool('dimension');
  if (e.key === 't') setActiveTool('text');
  if (e.key === 'Escape') setActiveTool('select');
});
```

---

## 📦 Predefined Layers

| Layer | Color | Use |
|-------|-------|-----|
| A-WALL | #ffffff | Walls |
| A-DOOR | #ffeb99 | Doors |
| A-WIND | #87ceeb | Windows |
| A-FLOR | #d1d1d6 | Floors |
| A-GLUE | #636366 | Guides |
| A-ANNO-DIMS | #ffd700 | Dimensions |
| A-ANNO-TEXT | #a2a2a7 | Labels |
| A-ANNO-SYMB | #e5e5ea | Symbols |
| HIDDEN | #636366 | Hidden |

---

## 🎓 Next Level

### Add Snapping
```javascript
const snap = (value, gridSize = 12) => Math.round(value / gridSize) * gridSize;
```

### Add Copy/Paste
```javascript
let clipboard = null;
const copy = (entity) => { clipboard = JSON.parse(JSON.stringify(entity)); };
const paste = () => blueprint.addEntity({ ...clipboard, id: Date.now() });
```

### Multi-Select
```javascript
const [selected, setSelected] = useState([]);
const toggleSelect = (entity) => {
  setSelected(prev => 
    prev.find(e => e.id === entity.id)
      ? prev.filter(e => e.id !== entity.id)
      : [...prev, entity]
  );
};
```

---

**Print this page for quick reference!** 📋
