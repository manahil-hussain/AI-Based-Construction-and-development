# 🏗️ Architectural Design System - Visual Guide

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER INTERFACE                               │
│  ┌────────────────────────────────────────────────────────┐    │
│  │         AutoCAD Files Modal Component                  │    │
│  │  • File Browser                                        │    │
│  │  • "View Blueprint" Button                             │    │
│  │  • "Generate Design" Button  ◄──── NEW FEATURE        │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ├─── View Blueprint ──┐
                            │                     │
                            └─── Generate Design ─┼───┐
                                                  │   │
                    ┌─────────────────────────────┘   │
                    │                                 │
                    ▼                                 ▼
        ┌───────────────────────┐      ┌──────────────────────────┐
        │   AutoCADParser       │      │ ArchitecturalDesigner    │
        │                       │      │                          │
        │  • Parse DXF          │      │  • Analyze Plot          │
        │  • Parse DWG          │      │  • Calculate Setbacks    │
        │  • Extract Entities   │      │  • Generate Layout       │
        │  • Create Blueprint   │      │  • Create Floor Plan     │
        └───────────────────────┘      │  • Build 3D Model        │
                    │                  │  • Generate Renders      │
                    │                  │  • Create Specs          │
                    │                  └──────────────────────────┘
                    │                              │
                    ▼                              ▼
        ┌───────────────────────┐      ┌──────────────────────────┐
        │   AutoCADViewer       │      │ ArchitecturalVisualization│
        │                       │      │                          │
        │  • Display Walls      │      │  • 2D Floor Plan         │
        │  • Show Doors/Windows │      │  • 3D Perspective        │
        │  • Interactive Select │      │  • Front Elevation       │
        │  • Properties Panel   │      │  • Specifications        │
        └───────────────────────┘      └──────────────────────────┘
```

---

## Data Flow Diagram

```
    ┌─────────────┐
    │  .dwg/.dxf  │
    │  CAD File   │
    └──────┬──────┘
           │
           ▼
    ┌─────────────────────┐
    │  AutoCADParser      │
    │  • Read file bytes  │
    │  • Parse format     │
    │  • Extract geometry │
    └──────┬──────────────┘
           │
           ▼
    ┌─────────────────────────┐
    │  Plot Outline Object    │
    │  {                      │
    │    walls: [...],        │
    │    dimensions: [...],   │
    │    plotWidth: 360,      │
    │    plotLength: 540      │
    │  }                      │
    └──────┬──────────────────┘
           │
           ▼
    ┌─────────────────────────────┐
    │  ArchitecturalDesigner      │
    │  Step 1: Analyze Plot       │
    │   → Calculate bounds        │
    │   → Determine area          │
    │   → Calculate setbacks      │
    │                             │
    │  Step 2: Select Layout      │
    │   → Compact (< 800 sq.ft)   │
    │   → Standard (800-1500)     │
    │   → Luxury (> 1500)         │
    │                             │
    │  Step 3: Generate Rooms     │
    │   → Place bedrooms          │
    │   → Add bathrooms           │
    │   → Living, kitchen, etc.   │
    │                             │
    │  Step 4: Add Elements       │
    │   → Exterior walls (9")     │
    │   → Interior walls (5")     │
    │   → Doors (42"/36"/30")     │
    │   → Windows (48" × 48")     │
    │                             │
    │  Step 5: Build 3D           │
    │   → Extrude walls           │
    │   → Add slabs & roof        │
    │   → Place columns           │
    │   → Structure layout        │
    │                             │
    │  Step 6: Specifications     │
    │   → Materials list          │
    │   → Construction details    │
    │   → Measurements            │
    └──────┬──────────────────────┘
           │
           ▼
    ┌─────────────────────────────┐
    │  Complete Design Object     │
    │  {                          │
    │    plotAnalysis: {...},     │
    │    floorPlan2D: {           │
    │      stories: 1,            │
    │      rooms: [               │
    │        {name, x, y, w, h},  │
    │        ...                  │
    │      ],                     │
    │      walls: [...],          │
    │      doors: [...],          │
    │      windows: [...]         │
    │    },                       │
    │    model3D: {               │
    │      floors: [...],         │
    │      roof: {...},           │
    │      structure: {...}       │
    │    },                       │
    │    specifications: {...}    │
    │  }                          │
    └──────┬──────────────────────┘
           │
           ▼
    ┌─────────────────────────────┐
    │  ArchitecturalVisualization │
    │                             │
    │  Canvas Rendering:          │
    │   → Draw floor plan         │
    │   → Render 3D view          │
    │   → Show elevations         │
    │   → Display specs           │
    │                             │
    │  User Controls:             │
    │   → Toggle views            │
    │   → Show/hide measurements  │
    │   → Zoom and pan            │
    └──────┬──────────────────────┘
           │
           ▼
    ┌─────────────────────────────┐
    │  Professional Presentation  │
    │  Ready for Client Approval  │
    └─────────────────────────────┘
```

---

## Layout Generation Logic

```
Plot Area Calculation
        │
        ▼
┌───────────────────┐
│ Area < 800 sq.ft? │──YES──► Compact Layout (2BHK)
└─────────┬─────────┘            │
          NO                     ├─ Living Room (40%)
          │                      ├─ Kitchen (20%)
          ▼                      ├─ Bedroom 1 (20%)
┌───────────────────┐            ├─ Bedroom 2 (15%)
│Area < 1500 sq.ft? │──YES──    └─ Bathroom (5%)
└─────────┬─────────┘
          NO              Standard Layout (3BHK)
          │                      │
          ▼                      ├─ Porch (5%)
┌───────────────────┐            ├─ Living Room (25%)
│ Area ≥ 1500 sq.ft │            ├─ Dining Room (15%)
└─────────┬─────────┘            ├─ Kitchen (15%)
          │                      ├─ Master Bedroom (20%)
          │                      ├─ Bedroom 2 (10%)
          │                      ├─ Bedroom 3 (5%)
          │                      └─ Bathrooms (5%)
          │
          └──────────► Luxury Layout (4+ BHK)
                              │
                              ├─ Entrance Lobby
                              ├─ Living + Drawing
                              ├─ Dining
                              ├─ Kitchen + Utility
                              ├─ 4+ Bedrooms
                              ├─ 3+ Bathrooms
                              ├─ Study/Office
                              └─ Storage/Servant
```

---

## Room Placement Algorithm

```
1. Start with plot boundaries
   ┌─────────────────────────────┐
   │                             │
   │         Full Plot           │
   │                             │
   └─────────────────────────────┘

2. Apply setbacks (15% front/rear, 10% sides)
   ┌─────────────────────────────┐
   │░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│ ← 15% Front
   │░░┌─────────────────────┐░░░│
   │░░│                     │░░░│ ← 10% Side
   │░░│   Buildable Area    │░░░│
   │░░│                     │░░░│
   │░░└─────────────────────┘░░░│
   │░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│ ← 15% Rear
   └─────────────────────────────┘

3. Divide into zones
   ┌───────────────────────────┐
   │     PUBLIC ZONE           │ ← Front 40%
   │  (Living, Dining, Porch)  │
   ├───────────────────────────┤
   │     SERVICE ZONE          │ ← Middle 30%
   │   (Kitchen, Utility)      │
   ├───────────────────────────┤
   │     PRIVATE ZONE          │ ← Rear 30%
   │  (Bedrooms, Bathrooms)    │
   └───────────────────────────┘

4. Place rooms with walls
   ┌───────────┬───────────────┐
   │           │               │
   │  Living   │    Kitchen    │
   │           │               │
   ├───────────┼───────┬───────┤
   │           │  Bed  │       │
   │  Master   │   2   │ Bath  │
   │  Bedroom  ├───────┤       │
   │           │  Bed  │       │
   │           │   3   │       │
   └───────────┴───────┴───────┘

5. Add doors and windows
   ┌───────────┬───────────────┐
   │     [W]   │   [W]         │
   │  Living   D    Kitchen    │
   │    [W]    │   [W]         │
   ├─────D─────┼───────┬───────┤
   │   [W]     D  Bed  │ [W]   │
   │  Master   D   2   D Bath  │
   │  Bedroom  ├───D───┤       │
   │   [W]     D  Bed  │       │
   │           D   3   │       │
   └───────────┴───────┴───────┘
   [W] = Window
   D = Door
```

---

## 3D Model Generation

```
2D Floor Plan → 3D Building Model

Step 1: Walls
─────────────────    ║══════════════════║
                 →   ║                  ║
─────────────────    ║                  ║
                     ║══════════════════║
2D Lines             3D Extruded Walls (10' height)

Step 2: Floors & Roof
║══════════════════║
║                  ║
║                  ║    ▲ Roof added
║══════════════════║    │
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓    ◄ Floor slab

Step 3: Openings
║══════║══════════║
║ DOOR ║          ║
║══════║  [WINDOW]║
║      ║          ║
║══════║══════════║
Doors & Windows cut into walls

Step 4: Structure
    ●────────●
    │        │
    │        │    ● = Columns (12"×12")
    │        │    ── = Beams (9"×12")
    ●────────●

Step 5: Complete Building
       ┌────────────┐
      /              \    Sloped Roof
     /                \
    ║══════║══════════║
    ║ DOOR ║  [WINDOW]║   Walls with Openings
    ║══════║══════════║
    ●────────●────────●   Structural Frame
    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   Foundation
```

---

## View Types Comparison

```
┌─────────────────────────────────────────────────────────────┐
│                    📐 2D FLOOR PLAN                          │
├─────────────────────────────────────────────────────────────┤
│  Top-down orthographic view                                 │
│                                                              │
│  ┌──────────┬────────────┐                                  │
│  │          │            │                                  │
│  │  Living  D  Kitchen   │  Shows:                          │
│  │   Room   │            │  • Exact wall positions          │
│  │  [W]     │   [W]      │  • Door swings                   │
│  ├────D─────┼──────┬─────┤  • Window locations              │
│  │          D  BR2 │Bath │  • Room labels                   │
│  │  Master  │      D     │  • Dimensions                    │
│  │          ├──D───┤     │  • Scale (1:100)                 │
│  │  [W]     D  BR3 │ [W] │                                  │
│  └──────────┴──────┴─────┘                                  │
│                                                              │
│  Best for: Room layout, furniture planning, measurements    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  🏠 3D PERSPECTIVE VIEW                      │
├─────────────────────────────────────────────────────────────┤
│  Isometric 3D projection                                    │
│                                                              │
│           ╱╲                                                 │
│          ╱  ╲      ← Roof                                    │
│         ╱────╲                                               │
│        ║══════║                                              │
│        ║ [  ] ║    ← Windows                                 │
│        ║══════║                                              │
│        ║ DOOR ║    ← Main Door                               │
│        ║══════║                                              │
│        ▓▓▓▓▓▓▓▓    ← Ground/Foundation                       │
│      🌳      🌳   ← Landscaping                              │
│                                                              │
│  Shows:                                                      │
│  • Building exterior                                         │
│  • Overall shape and form                                    │
│  • Material textures                                         │
│  • Landscaping context                                       │
│  • Depth and shadows                                         │
│                                                              │
│  Best for: Client presentation, overall aesthetics          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  🏛️ FRONT ELEVATION                          │
├─────────────────────────────────────────────────────────────┤
│  Orthographic front view                                    │
│                                                              │
│         ┌───────────────────┐                                │
│         │___________________│   ← Roof line                  │
│         ║═════════════════════║                              │
│         ║ [  ]  [  ]  [  ] ║   ← Upper windows              │
│         ║═════════════════════║                              │
│         ║ [  ]  [  ]  [  ] ║   ← Lower windows              │
│         ║══════║══════════════║                              │
│         ║ DOOR ║              ║   ← Main entrance            │
│         ║══════║══════════════║                              │
│         ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓   ← Ground level              │
│                                                              │
│  Shows:                                                      │
│  • Facade design                                             │
│  • Window arrangement                                        │
│  • Door placement                                            │
│  • Building height                                           │
│  • Material finishes                                         │
│                                                              │
│  Best for: Facade approval, permit submissions              │
└─────────────────────────────────────────────────────────────┘
```

---

## Material Layers Visualization

```
┌─────────────────────────────────────────────────────────────┐
│                  WALL CROSS-SECTION                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  EXTERIOR WALL (9" thick):                                   │
│                                                              │
│  ║ 🎨 ║ 🧱🧱🧱🧱🧱 ║ 🎨 ║                                      │
│    │        │        │                                       │
│    │        │        └── Interior Plaster & Paint (½")       │
│    │        └────────── Brick Masonry (8")                   │
│    └──────────────────── Exterior Paint & Texture (½")       │
│                                                              │
│  INTERIOR WALL (5" thick):                                   │
│                                                              │
│  ║ 🎨 ║ 🧱🧱🧱 ║ 🎨 ║                                          │
│    │      │      │                                           │
│    │      │      └── Interior Plaster & Paint (½")           │
│    │      └──────── Brick Masonry (4")                       │
│    └──────────────── Interior Plaster & Paint (½")           │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                   FLOOR CROSS-SECTION                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ▓▓▓▓▓▓▓▓▓▓▓  ← Vitrified Tiles (½")                         │
│  ═══════════  ← Bedding Mortar (1")                          │
│  ▓▓▓▓▓▓▓▓▓▓▓  ← RCC Slab (6")                                │
│  ▒▒▒▒▒▒▒▒▒▒▒  ← POP Ceiling Finish (½")                      │
│                                                              │
│  Total Floor-to-Floor: 10' - 0"                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Interaction Map

```
┌──────────────────────────────────────────────────────────────┐
│                                                               │
│                    USER CLICKS BUTTON                         │
│                            │                                  │
│                            ▼                                  │
│         ┌──────────────────────────────────┐                 │
│         │  AutoCADFilesModal.js            │                 │
│         │  • Handles button clicks         │                 │
│         │  • Manages loading states        │                 │
│         │  • Shows errors                  │                 │
│         └──────────┬───────────┬───────────┘                 │
│                    │           │                              │
│    View Blueprint  │           │  Generate Design             │
│                    ▼           ▼                              │
│         ┌─────────────┐   ┌───────────────┐                 │
│         │ Parser.js   │   │ Designer.js   │                 │
│         └──────┬──────┘   └───────┬───────┘                 │
│                │                   │                          │
│                ▼                   ▼                          │
│         ┌─────────────┐   ┌───────────────┐                 │
│         │   Basic     │   │   Complete    │                 │
│         │  Blueprint  │   │    Design     │                 │
│         └──────┬──────┘   └───────┬───────┘                 │
│                │                   │                          │
│                ▼                   ▼                          │
│         ┌─────────────┐   ┌───────────────┐                 │
│         │AutoCADViewer│   │Architectural  │                 │
│         │    .jsx     │   │Visualization  │                 │
│         └─────────────┘   └───────────────┘                 │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## File Dependencies

```
App.js
  │
  └─── AutoCADFilesModal.js
         ├─── AutoCADParser.js
         │      └─── (returns blueprint object)
         │
         ├─── ArchitecturalDesigner.js
         │      ├─── analyzePlotOutline()
         │      ├─── createFloorPlan()
         │      ├─── generate3DModel()
         │      └─── createRenders()
         │      └─── (returns complete design)
         │
         ├─── AutoCADViewer.jsx
         │      └─── (displays basic blueprint)
         │
         └─── ArchitecturalVisualization.jsx
                ├─── render2DFloorPlan()
                ├─── render3DView()
                └─── (displays complete design)
```

---

## State Management Flow

```
AutoCADFilesModal Component State:

┌─────────────────────────────────────────┐
│ [files] - Available CAD files list     │
│ [loading] - Files loading state        │
│ [error] - Error messages               │
│ [parsing] - Parse in progress          │
│ [viewingBlueprint] - Blueprint data    │
│ [generatingDesign] - Design generation │
│ [architecturalDesign] - Complete design│
└─────────────────────────────────────────┘

State Transitions:

Initial State
    │
    ├─ User clicks "View Blueprint"
    │     ↓
    │  [parsing = true]
    │     ↓
    │  Parse CAD file
    │     ↓
    │  [viewingBlueprint = blueprintData]
    │     ↓
    │  Render AutoCADViewer
    │
    └─ User clicks "Generate Design"
          ↓
       [generatingDesign = true]
          ↓
       Parse CAD file
          ↓
       Generate design
          ↓
       [architecturalDesign = designData]
          ↓
       Render ArchitecturalVisualization
```

---

This visual guide helps understand how all components work together to transform AutoCAD plots into professional architectural designs!
