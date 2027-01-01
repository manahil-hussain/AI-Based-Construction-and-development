# ⚡ AutoCAD Blueprint System - Quick Start

## What You Have

A complete system to **parse AutoCAD files and display them as interactive architectural blueprints**.

### Files Created:
1. ✅ `AutoCADParser.js` - Parse DWG/DXF files
2. ✅ `AutoCADViewer.jsx` - Display blueprints interactively
3. ✅ `AutoCADFilesModal.js` - Updated file browser
4. ✅ `AUTOCAD_ARCHITECTURE.md` - Full documentation

---

## 🚀 How It Works

### Step 1: User clicks "AutoCAD Files" button
```
Click Button → AutoCADFilesModal Opens
```

### Step 2: Select a blueprint file
```
Select File → Click "View Blueprint" Button
```

### Step 3: System parses the file
```
AutoCADParser → Extract Geometry → Create Blueprint Object
```

### Step 4: Blueprint displays interactively
```
AutoCADViewer → Show Walls, Doors, Windows, Dimensions → User can zoom/pan/select
```

---

## 📋 Supported File Types

✅ **DXF Files** (.dxf)
- ASCII-based AutoCAD format
- Fully supported
- Fast parsing

✅ **DWG Files** (.dwg)
- Binary AutoCAD format
- Basic support
- Slower parsing

---

## 💻 Usage Examples

### Example 1: Basic Usage (Already Integrated)

```javascript
// In your app, the system is already set up:
// 1. Click 🏗️ AutoCAD Files button in BlueprintCanvas
// 2. Select a .dwg or .dxf file
// 3. Click "View Blueprint"
// 4. Interactive blueprint displays!
```

### Example 2: Parse File Manually

```javascript
import AutoCADParser from './utils/AutoCADParser';

const parseMyFile = async (file) => {
  const parser = new AutoCADParser();
  const blueprint = await parser.parseFile(file, file.name);
  
  console.log('Plot size:', blueprint.plotWidth, 'x', blueprint.plotLength);
  console.log('Walls:', blueprint.walls.length);
  console.log('Doors:', blueprint.doors.length);
  console.log('Windows:', blueprint.windows.length);
};
```

### Example 3: Extract Wall Information

```javascript
import AutoCADParser from './utils/AutoCADParser';

const analyzeWalls = async (file) => {
  const parser = new AutoCADParser();
  const blueprint = await parser.parseFile(file, file.name);
  
  blueprint.walls.forEach((wall, idx) => {
    const x1 = wall.x1 / 6;  // Convert pixels to feet
    const y1 = wall.y1 / 6;
    const x2 = wall.x2 / 6;
    const y2 = wall.y2 / 6;
    
    const length = Math.sqrt(
      Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)
    );
    
    console.log(`Wall ${idx + 1}: ${length.toFixed(1)}'`);
  });
};
```

### Example 4: Generate Statistics

```javascript
const getStats = async (file) => {
  const parser = new AutoCADParser();
  const bp = await parser.parseFile(file, file.name);
  
  return {
    totalWalls: bp.walls.length,
    totalDoors: bp.doors.length,
    totalWindows: bp.windows.length,
    totalAnnotations: bp.annotations.length,
    plotArea: bp.plotWidth * bp.plotLength,
    bedrooms: bp.bedrooms,
    storeys: bp.storeys
  };
};
```

---

## 🎨 Blueprint Object Structure

```javascript
{
  plotWidth: 30,              // Plot width in feet
  plotLength: 60,             // Plot length in feet
  bedrooms: 2,                // Number of bedrooms
  storeys: 1,                 // Number of stories
  rooms: [],                  // Room definitions
  walls: [                    // Wall segments
    {
      type: 'wall',
      x1: 50,                 // Start X (pixels)
      y1: 50,                 // Start Y (pixels)
      x2: 250,                // End X (pixels)
      y2: 50,                 // End Y (pixels)
      thickness: 8,           // Wall thickness (pixels)
      layer: '0'              // CAD layer
    },
    // ... more walls
  ],
  doors: [                    // Door positions
    {
      x: 150,
      y: 50,
      width: 30,
      type: 'door'
    },
    // ... more doors
  ],
  windows: [                  // Window positions
    {
      x: 250,
      y: 100,
      width: 40,
      type: 'window'
    },
    // ... more windows
  ],
  dimensions: [               // Dimension lines
    {
      x1: 50,
      y1: 40,
      x2: 250,
      y2: 40,
      label: "200'"
    },
    // ... more dimensions
  ],
  annotations: [              // Text labels
    {
      x: 150,
      y: 175,
      text: 'Living Room',
      fontSize: 12
    },
    // ... more text
  ],
  source: 'AutoCAD Import'
}
```

---

## 🔍 Interactive Features

### AutoCADViewer Controls

**Toolbar:**
- 🔍+ **Zoom In** - Enlarge view
- 🔍- **Zoom Out** - Reduce view
- ↺ **Reset** - Back to default
- % **Zoom Display** - Current zoom level

**Canvas:**
- Click elements to select
- View properties in panel
- Scroll to zoom (if supported)

**Properties Panel:**
- Shows selected element type
- Displays key properties
- Click ✕ to deselect

---

## 📊 Coordinate System

```
DXF/DWG Drawing Units
    ↓
Multiply by 6 (scale factor)
    ↓
SVG Pixels (Display coordinates)

Example: 10 feet = 10 × 6 = 60 pixels on screen
```

---

## 🎯 Entity Mapping

### What Gets Parsed

| AutoCAD Entity | Maps To | Color |
|---|---|---|
| LINE | Wall segment | White #fff |
| POLYLINE | Multi-segment wall | White #fff |
| CIRCLE | Door or window | Yellow/Cyan |
| ARC | Door swing | Yellow #ffeb99 |
| TEXT | Label/annotation | Gray #a2a2a7 |
| MTEXT | Multi-line text | Gray #a2a2a7 |
| DIMENSION | Measurement line | Gold #ffd700 |
| INSERT | Block reference | Layer color |

---

## 🔧 Configuration

### Change Scale (pixels per foot)

```javascript
const parser = new AutoCADParser();
parser.scale = 12;  // Now: 12 pixels per foot (default: 6)
```

### Change Rendering Colors

Edit `AutoCADViewer.jsx`:

```jsx
// Change wall color
<line stroke="#ff0000" />  // Red instead of white

// Change door color
stroke="#ff00ff"  // Magenta instead of yellow

// Change window color
stroke="#00ff00"  // Green instead of cyan
```

---

## 🐛 Common Issues & Solutions

### Issue: "No files found"
**Solution:** Add AutoCAD files to `public/autocad/` folder
```
public/
├── autocad/
│   ├── floor_plan.dwg
│   ├── floor_plan.dxf
│   └── layout.dwg
└── ...
```

### Issue: "Unsupported file format"
**Solution:** Only .dwg and .dxf files supported
```
✅ Correct:  file.dwg, file.dxf
❌ Wrong:    file.pdf, file.dwt
```

### Issue: "Invalid DWG file"
**Solution:** File may be corrupted
- Try saving as DXF in AutoCAD
- Or re-save the DWG file

### Issue: "Slow rendering"
**Solution:** File is too large
- Simplify geometry in AutoCAD
- Use DXF format (faster than DWG)
- Close other browser tabs

---

## 📈 Feature Checklist

- ✅ Parse DXF files
- ✅ Parse DWG files
- ✅ Extract walls
- ✅ Extract doors
- ✅ Extract windows
- ✅ Extract dimensions
- ✅ Extract text annotations
- ✅ Zoom in/out
- ✅ Pan view
- ✅ Select elements
- ✅ Show properties
- ✅ Error handling
- ✅ Multiple file format support

---

## 🚀 Next Steps

1. **Test the system:**
   - Open your app
   - Click 🏗️ "AutoCAD Files" button
   - Select a .dwg or .dxf file
   - Click "View Blueprint"

2. **Add your own files:**
   - Create `public/autocad/` folder
   - Copy .dwg/.dxf files there
   - Refresh and they appear

3. **Customize appearance:**
   - Edit colors in `AutoCADViewer.jsx`
   - Adjust scale in `AutoCADParser.js`
   - Modify UI in `AutoCADFilesModal.js`

4. **Integrate with your workflow:**
   - Use `onLoadArchitecture` callback
   - Export data to Blueprint Engine
   - Create design variations

---

## 💾 Storage Location

### Your Files Are Here:
```
src/
├── utils/
│   └── AutoCADParser.js         ← Core parser
├── components/
│   ├── AutoCADViewer.jsx        ← Display viewer
│   └── AutoCADFilesModal.js     ← Updated modal
└── ... (other files)

Documentation:
├── AUTOCAD_ARCHITECTURE.md      ← Full documentation
└── This file (QUICK_START.md)   ← Quick reference
```

---

## 📞 Help & Documentation

**For detailed information:**
- Read: `AUTOCAD_ARCHITECTURE.md` (in project root)
- Contains: Full API, examples, troubleshooting

**For code examples:**
- Check: Source code comments
- Look: `AutoCADParser.js` method documentation

**For issues:**
- Check browser console (F12)
- Read error messages carefully
- Verify file format (.dwg or .dxf)

---

## ✨ Key Features

🎯 **Automatic Detection** - Detects DWG vs DXF format  
📐 **Accurate Parsing** - Extracts all geometry  
🎨 **Color Support** - Maps AutoCAD colors  
📊 **Full Statistics** - Counts rooms, doors, windows  
🔄 **Easy Integration** - Works with existing Blueprint system  
⚡ **Fast Processing** - Parses large files quickly  
🖱️ **Interactive View** - Zoom, pan, select elements  

---

## 🎓 Learning Path

1. **Day 1:** Use the system (click buttons, view blueprints)
2. **Day 2:** Understand how it works (read AUTOCAD_ARCHITECTURE.md)
3. **Day 3:** Customize appearance (edit colors, scale)
4. **Day 4+:** Integrate with your workflow (use callbacks, export data)

---

**Your AutoCAD blueprint system is ready to use! 🏗️**

Start by uploading a DWG or DXF file and clicking "View Blueprint"
