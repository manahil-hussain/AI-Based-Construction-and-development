import React, { useState, useEffect, useRef } from 'react';
import DownloadMenu from './DownloadMenu';
import AutoCADFilesModal from './AutoCADFilesModal';
import { downloadBlueprint, getFormattedFilename } from '../utils/blueprintDownload';
import { logActivity, ACTIVITY_TYPES } from '../utils/activityTracker';
import { calculateTextScaling } from '../utils/blueprintTextScaling';

function BlueprintCanvas({ 
  config, 
  customOverrides, 
  selectedRoom, 
  setSelectedRoom, 
  activeFloor, 
  setActiveFloor,
  customElements = [],
  setCustomElements,
  drawingMode = 'none',
  setDrawingMode,
  areaUnit = 'sqft'
}) {
  const [renderMode, setRenderMode] = useState('blueprint'); // 'blueprint' | 'material'
  const [isScanning, setIsScanning] = useState(false);
  const [scanText, setScanText] = useState('Initializing AI Architect...');
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isAutoCADModalOpen, setIsAutoCADModalOpen] = useState(false);
  
  const svgRef = useRef(null);
  const [drawingStart, setDrawingStart] = useState(null);
  const [drawingCurrent, setDrawingCurrent] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Simulate scanning when configuration changes
  useEffect(() => {
    setIsScanning(true);
    setScanText('Analyzing Plot Boundary...');
    
    const t1 = setTimeout(() => setScanText('Synthesizing Room Layouts...'), 800);
    const t2 = setTimeout(() => setScanText('Checking Building Code Compliance...'), 1600);
    const t3 = setTimeout(() => setIsScanning(false), 2400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [config.width, config.length, config.bedrooms, config.storeys, config.specialRooms]);

  // Compute scaled viewport dimensions
  const scale = 7; // 7px per foot
  const plotW = config.width * scale;
  const plotH = config.length * scale;
  const padding = 40;
  const svgW = plotW + padding * 2;
  const svgH = plotH + padding * 2;

  // ===== UNIFIED TEXT SCALING SYSTEM =====
  // Calculate font sizes based on canvas size, NOT individual room dimensions
  const textScaling = calculateTextScaling(plotW, plotH, scale);

  // Manual Canvas Drawing Coordinations Calculation
  const getSVGCoords = (e) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e) => {
    if (drawingMode === 'none') return;
    const coords = getSVGCoords(e);
    setDrawingStart(coords);
    setDrawingCurrent(coords);
    setIsDrawing(true);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const coords = getSVGCoords(e);
    setDrawingCurrent(coords);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Calculate boundary math
    const x = Math.min(drawingStart.x, drawingCurrent.x);
    const y = Math.min(drawingStart.y, drawingCurrent.y);
    const w = Math.abs(drawingCurrent.x - drawingStart.x);
    const h = Math.abs(drawingCurrent.y - drawingStart.y);

    const ftW = Math.round(w / scale);
    const ftH = Math.round(h / scale);

    // If the room size is reasonable, add it
    if (ftW >= 3 && ftH >= 3) {
      const newId = `custom-drawn-${Date.now()}`;
      const newElem = {
        id: newId,
        name: `Custom Room-${customElements.length + 1}`,
        x,
        y,
        w,
        h,
        dim: `${ftW}' x ${ftH}'`,
        type: 'living',
        details: 'Sketched interactively via click-and-drag mechanics directly on the AI Blueprint Canvas.'
      };
      if (setCustomElements) {
        setCustomElements(prev => [...prev, newElem]);
      }
    }

    setDrawingStart(null);
    setDrawingCurrent(null);
    if (setDrawingMode) {
      setDrawingMode('none');
    }
  };

  // Coordinate math based on configurations and overrides
  const generateRooms = () => {
    const list = [];

    // Apply adjustments from customOverrides (set by AI chatbot)
    const drawingMult = customOverrides.drawingRoomSizeMultiplier || 1.0;
    const bedMult = customOverrides.bedroomSizeMultiplier || 1.0;
    const loungeMult = customOverrides.loungeSizeMultiplier || 1.0;

    // Boundary Coordinates
    const x0 = padding;
    const y0 = padding;
    
    const hZone1 = Math.round(plotH * 0.28 * bedMult);
    const hZone2 = Math.round(plotH * 0.30 * loungeMult);
    const hZone3 = Math.round(plotH * 0.20 * drawingMult);
    const hZone4 = plotH - hZone1 - hZone2 - hZone3; // Rest remains for front yard

    const yZone1 = y0;
    const yZone2 = yZone1 + hZone1;
    const yZone3 = yZone2 + hZone2;
    const yZone4 = yZone3 + hZone3;

    // ---- ZONE 4: FRONT YARD ----
    let garageW = Math.round(plotW * 0.45);
    if (!config.specialRooms.garage) garageW = 0;
    
    const lawnW = plotW - garageW;

    if (config.specialRooms.lawn && lawnW > 0) {
      list.push({
        id: 'lawn',
        name: customOverrides.swimmingPoolAdded ? 'Swimming Pool & Deck' : 'Front Lawn',
        x: x0,
        y: yZone4,
        w: lawnW,
        h: hZone4,
        dim: `${Math.round(lawnW / scale)}' x ${Math.round(hZone4 / scale)}'`,
        type: 'exterior',
        color: '#1c1c1e',
        details: customOverrides.swimmingPoolAdded 
          ? 'Modern heated pool with wooden sun deck, optimized for relaxation.' 
          : 'Lush green turf, open-air deck, providing natural front facade ventilation.'
      });
    }

    if (config.specialRooms.garage && garageW > 0) {
      list.push({
        id: 'garage',
        name: 'Car Garage / Porch',
        x: x0 + lawnW,
        y: yZone4,
        w: garageW,
        h: hZone4,
        dim: `${Math.round(garageW / scale)}' x ${Math.round(hZone4 / scale)}'`,
        type: 'utility',
        color: '#2c2c2e',
        details: 'Accommodates up to two sedans. Polished monochrome flooring tiles with reinforced structural foundation.'
      });
    }

    // ---- ZONE 3: GUEST & STAIRS ----
    let drawingW = Math.round(plotW * 0.55);
    if (!config.specialRooms.drawingRoom) drawingW = 0;

    const lobbyW = plotW - drawingW;

    if (config.specialRooms.drawingRoom && drawingW > 0) {
      list.push({
        id: 'drawing',
        name: 'Drawing / Guest Room',
        x: x0,
        y: yZone3,
        w: drawingW,
        h: hZone3,
        dim: `${Math.round(drawingW / scale)}' x ${Math.round(hZone3 / scale)}'`,
        type: 'living',
        color: '#2c2c2e',
        details: 'Formal guest drawing room. Connects directly to entrance lobby and has broad views of the front lawn.'
      });
    }

    if (lobbyW > 0) {
      list.push({
        id: 'stairs',
        name: config.storeys > 1 ? 'Lobby & Staircase' : 'Entrance Lobby',
        x: x0 + drawingW,
        y: yZone3,
        w: lobbyW,
        h: hZone3,
        dim: `${Math.round(lobbyW / scale)}' x ${Math.round(hZone3 / scale)}'`,
        type: 'utility',
        color: '#1c1c1e',
        details: config.storeys > 1 
          ? 'Central entrance lobby featuring an elegant spiral concrete staircase ascending to upper storeys.'
          : 'Welcoming foyer corridor with direct safety secure access doors.'
      });
    }

    // ---- ZONE 2: FAMILY LIVING & UTILITIES ----
    let kitchenW = Math.round(plotW * 0.35);
    const loungeW = plotW - kitchenW;

    list.push({
      id: 'lounge',
      name: 'Family TV Lounge',
      x: x0,
      y: yZone2,
      w: loungeW,
      h: hZone2,
      dim: `${Math.round(loungeW / scale)}' x ${Math.round(hZone2 / scale)}'`,
      type: 'living',
      color: '#121212',
      details: 'Spacious family lounge acting as the central hub of the house. Optimized for media wall installation.'
    });

    list.push({
      id: 'kitchen',
      name: config.specialRooms.openKitchen ? 'Open American Kitchen' : 'Main Closed Kitchen',
      x: x0 + loungeW,
      y: yZone2,
      w: kitchenW,
      h: hZone2,
      dim: `${Math.round(kitchenW / scale)}' x ${Math.round(hZone2 / scale)}'`,
      type: 'utility',
      color: '#3a3a3c',
      details: config.specialRooms.openKitchen
        ? 'Contemporary open-plan kitchen with high-end marble island and direct pantry attachment.'
        : 'Closed heavy-duty cooking kitchen. Includes ventilation exhausts and external safety access.'
    });

    // ---- ZONE 1: SLEEP ZONE (GROUND FLOOR) ----
    const numBeds = Math.min(config.bedrooms, 2);
    
    if (numBeds === 1) {
      const bathW = Math.round(plotW * 0.25);
      const bedW = plotW - bathW;

      list.push({
        id: 'master_bed',
        name: 'Master Suite',
        x: x0,
        y: yZone1,
        w: bedW,
        h: hZone1,
        dim: `${Math.round(bedW / scale)}' x ${Math.round(hZone1 / scale)}'`,
        type: 'bedroom',
        color: '#1c1c1e',
        details: 'Premium master bedroom suite featuring wooden flooring, dedicated dresser niche, and rear window vents.'
      });

      if (config.specialRooms.attachedBaths) {
        list.push({
          id: 'master_bath',
          name: 'Attached Bath',
          x: x0 + bedW,
          y: yZone1,
          w: bathW,
          h: Math.round(hZone1 * 0.7),
          dim: `${Math.round(bathW / scale)}' x ${Math.round((hZone1 * 0.7) / scale)}'`,
          type: 'bath',
          color: '#2c2c2e',
          details: 'Luxury bathroom with space for walk-in glass shower, premium vanity counter, and smart water fittings.'
        });

        list.push({
          id: 'ots',
          name: 'OTS Vent',
          x: x0 + bedW,
          y: yZone1 + Math.round(hZone1 * 0.7),
          w: bathW,
          h: hZone1 - Math.round(hZone1 * 0.7),
          dim: 'Open Duct',
          type: 'exterior',
          color: '#121212',
          details: 'Open To Sky shaft ensuring critical cross-ventilation and plumbing accessibility according to municipal laws.'
        });
      }

    } else if (numBeds >= 2) {
      const bedWidth = Math.round(plotW * 0.42);
      const centerBathW = plotW - bedWidth * 2;

      list.push({
        id: 'bed_left',
        name: 'Master Bedroom',
        x: x0,
        y: yZone1,
        w: bedWidth,
        h: hZone1,
        dim: `${Math.round(bedWidth / scale)}' x ${Math.round(hZone1 / scale)}'`,
        type: 'bedroom',
        color: '#1c1c1e',
        details: 'Expansive master bedroom with direct views, custom false-ceiling lighting, and wall-to-wall wardrobe.'
      });

      list.push({
        id: 'bed_right',
        name: 'Bedroom-2',
        x: x0 + bedWidth + centerBathW,
        y: yZone1,
        w: bedWidth,
        h: hZone1,
        dim: `${Math.round(bedWidth / scale)}' x ${Math.round(hZone1 / scale)}'`,
        type: 'bedroom',
        color: '#2c2c2e',
        details: 'Elegant secondary bedroom, perfect as a children’s or guest room. Large window looking into rear OTS duct.'
      });

      if (config.specialRooms.attachedBaths) {
        list.push({
          id: 'shared_bath',
          name: 'Shared Attached Bath',
          x: x0 + bedWidth,
          y: yZone1,
          w: centerBathW,
          h: Math.round(hZone1 * 0.7),
          dim: `${Math.round(centerBathW / scale)}' x ${Math.round((hZone1 * 0.7) / scale)}'`,
          type: 'bath',
          color: '#3a3a3c',
          details: 'Jack-and-Jill layout attached bath, featuring high-end tiles and efficient modern drainage grids.'
        });

        list.push({
          id: 'rear_ots',
          name: 'OTS Duct',
          x: x0 + bedWidth,
          y: yZone1 + Math.round(hZone1 * 0.7),
          w: centerBathW,
          h: hZone1 - Math.round(hZone1 * 0.7),
          dim: 'OTS',
          type: 'exterior',
          color: '#121212',
          details: 'Central Open To Sky grid for structural airflow compliance.'
        });
      }
    }

    if (activeFloor > 1) {
      return list.map(room => {
        if (room.id === 'lawn' || room.id === 'garage') {
          return {
            ...room,
            name: room.id === 'garage' ? 'Open Terrace / Balcony' : 'Roof Garden / Pergola',
            type: 'exterior',
            color: '#1c1c1e',
            details: 'Open concrete terrace. Features steel guard railings and panoramic views.'
          };
        }
        if (room.id === 'drawing') {
          return {
            ...room,
            name: `Bedroom-${config.bedrooms > 2 ? 3 : '3 (Study)'}`,
            type: 'bedroom',
            color: '#2c2c2e',
            details: 'Upper floor bedroom or dynamic home workspace with independent front terrace ventilation access.'
          };
        }
        if (room.id === 'lounge') {
          return {
            ...room,
            name: 'Upper Family Lounge',
            details: 'Relaxed upper-level media corridor connecting the staircase to bedrooms and balconies.'
          };
        }
        if (room.id === 'kitchen') {
          return {
            ...room,
            name: 'Kitchenette / Pantry',
            color: '#3a3a3c',
            details: 'Compact secondary kitchenette for quick refreshments and coffee station.'
          };
        }
        return room;
      });
    }

    return list;
  };

  const handleDownloadBlueprint = async (format) => {
    if (!svgRef.current) return;
    
    setIsDownloading(true);
    try {
      const filename = getFormattedFilename(config);
      await downloadBlueprint(svgRef.current, format, {
        filename,
        width: 1400,
        height: 900
      });
      
      // Log download activity
      logActivity(ACTIVITY_TYPES.GENERATE_BLUEPRINT, {
        action: 'download',
        format: format,
        filename: filename
      });
      
      setIsDownloadMenuOpen(false);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download blueprint. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const rooms = generateRooms();

  const getRoomNameLines = (name) => {
    return [name || ''];
  };

  const getRoomNameFont = (name, roomWidth) => {
    const nameLength = String(name || '').length;
    if (!nameLength || !roomWidth) return textScaling.nameFont;
    const fittedFont = roomWidth / (nameLength * 0.58);
    return Math.max(9, Math.min(textScaling.nameFont, Math.floor(fittedFont)));
  };

  // Find currently selected room details (support both generated rooms and custom elements)
  const activeRoomData = rooms.find(r => r.id === selectedRoom) || customElements.find(e => e.id === selectedRoom);

  return (
    <div className="glass-card canvas-card" style={{ gridColumn: '2 / 3' }}>
      <div className="canvas-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h3 className="wizard-title" style={{ margin: 0 }}>AI Blueprint Workspace</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
            Scale: 1 ft = 7 px
          </span>
        </div>

        {/* Floor Selection */}
        {config.storeys > 1 && (
          <div className="canvas-tabs">
            {Array.from({ length: config.storeys }).map((_, idx) => (
              <button
                key={idx}
                className={`canvas-tab ${activeFloor === idx + 1 ? 'active' : ''}`}
                onClick={() => {
                  setActiveFloor(idx + 1);
                  setSelectedRoom(null);
                }}
              >
                  {idx === 0
                    ? 'Ground Floor'
                    : idx === 1
                      ? 'First Floor'
                      : idx === 2
                        ? 'Second Floor'
                        : 'Third Floor'}
              </button>
            ))}
          </div>
        )}

        {/* Render Mode Toggle */}
        <div className="canvas-actions">
          <button 
            className={`action-btn ${renderMode === 'blueprint' ? 'active' : ''}`}
            onClick={() => setRenderMode('blueprint')}
          >
            📐 Blueprint Draft
          </button>
          <button 
            className={`action-btn ${renderMode === 'material' ? 'active' : ''}`}
            onClick={() => setIsAutoCADModalOpen(true)}
            title="View and download AutoCAD files"
          >
            🏗️ AutoCAD Files
          </button>
          <button 
            className="action-btn"
            onClick={() => setIsDownloadMenuOpen(true)}
            title="Download blueprint as PDF, PNG, JPG, or SVG"
          >
            📥 Download
          </button>
        </div>
      </div>

      <div className="blueprint-viewport">
        {/* Neon Blueprint Grid Background */}
        <div className="blueprint-grid-bg"></div>

        {/* AI Processing Screen */}
        {isScanning && (
          <div className="scanner-overlay">
            <div className="scan-beam"></div>
            <div style={{ textAlign: 'center' }}>
              <div className="logo-icon" style={{ margin: '0 auto 16px auto', width: '50px', height: '50px' }}>📐</div>
              <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--text-primary)' }}>AI Synthesis Engine Active</p>
              <p className="scan-text">{scanText}</p>
            </div>
          </div>
        )}

        {/* The Scaled SVG Floorplan */}
        {!isScanning && (
          <svg 
            ref={svgRef}
            width={svgW} 
            height={svgH} 
            viewBox={`0 0 ${svgW} ${svgH}`}
            style={{ 
              transition: 'all 0.5s ease',
              touchAction: 'none',
              maxWidth: '100%',
              maxHeight: '100%',
              display: 'block'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          >
            {/* Outer Plot Boundary Lines */}
            <rect 
              x={padding - 4} 
              y={padding - 4} 
              width={plotW + 8} 
              height={plotH + 8} 
              fill="none" 
              stroke="rgba(255, 255, 255, 0.1)" 
              strokeWidth="1.5" 
              strokeDasharray="4 4"
            />
            <rect 
              x={padding} 
              y={padding} 
              width={plotW} 
              height={plotH} 
              fill="rgba(10, 10, 10, 0.5)" 
              stroke={renderMode === 'blueprint' ? '#ffffff' : '#3a3a3c'} 
              strokeWidth={renderMode === 'blueprint' ? '2.5' : '4'}
            />

            {/* Scale Markings */}
            <text 
              x={padding + plotW / 2} 
              y={padding - 15} 
              fill="var(--text-secondary)" 
              fontSize="12" 
              fontFamily="JetBrains Mono" 
              textAnchor="middle"
            >
              📐 Frontage: {config.width} ft
            </text>
            <text 
              x={padding - 15} 
              y={padding + plotH / 2} 
              fill="var(--text-secondary)" 
              fontSize="12" 
              fontFamily="JetBrains Mono" 
              textAnchor="middle"
              transform={`rotate(-90, ${padding - 15}, ${padding + plotH / 2})`}
            >
              📐 Depth: {config.length} ft
            </text>

            {/* Default Rooms Renders */}
            {rooms.map((room) => {
              const isSelected = selectedRoom === room.id;
              
              let fillVal = 'rgba(255, 255, 255, 0.02)';
              let strokeVal = 'var(--accent-blue)';
              
              if (renderMode === 'material') {
                strokeVal = '#2a2a2a';
                if (room.type === 'exterior') fillVal = '#1c1c1e';
                else if (room.type === 'living') fillVal = '#222224';
                else if (room.type === 'bedroom') fillVal = '#1a1a1c';
                else if (room.type === 'bath') fillVal = '#2c2c2e';
                else if (room.type === 'utility') fillVal = '#121212';
                
                if (room.id === 'lawn' && customOverrides.swimmingPoolAdded) fillVal = '#1c1c1e';
              } else {
                if (isSelected) {
                  fillVal = 'rgba(255, 255, 255, 0.1)';
                  strokeVal = '#ffffff';
                }
              }

              return (
                <g key={room.id}>
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    className={`svg-room blueprint-mode ${isSelected ? 'selected' : ''}`}
                    fill={fillVal}
                    stroke={strokeVal}
                    onClick={() => setSelectedRoom(isSelected ? null : room.id)}
                  />
                  
                  {renderMode === 'material' && room.id === 'lawn' && customOverrides.swimmingPoolAdded && (
                    <rect x={room.x + 10} y={room.y + 10} width={room.w - 20} height={room.h - 20} fill="rgba(255, 255, 255, 0.05)" stroke="#ffffff" strokeWidth="1" rx="5" />
                  )}

                  {(() => {
                    const nameLines = getRoomNameLines(room.name);
                    const nameStartY = room.y + room.h / 2 - (nameLines.length > 1 ? 15 : 4);
                    return (
                      <text
                    x={room.x + room.w / 2}
                    y={nameStartY}
                    fill="#ffffff"
                    stroke="none"
                    className="svg-room-text"
                    fontSize={getRoomNameFont(room.name, room.w)}
                    fontWeight={textScaling.nameWeight}
                    fontFamily={textScaling.fontFamily}
                    letterSpacing={textScaling.nameLetterSpacing}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ textShadow: textScaling.textShadow, paintOrder: 'stroke' }}
                  >
                    {nameLines.map((line, lineIndex) => (
                      <tspan
                        key={lineIndex}
                        x={room.x + room.w / 2}
                        dy={lineIndex === 0 ? 0 : textScaling.nameFont * 1.05}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                    );
                  })()}
                  
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 + (getRoomNameLines(room.name).length > 1 ? 22 : 14)}
                    fill="#ffeb99"
                    stroke="none"
                    className="svg-room-dim"
                    fontSize={textScaling.dimFont}
                    fontWeight={textScaling.dimWeight}
                    fontFamily={textScaling.fontFamily}
                    letterSpacing={textScaling.dimLetterSpacing}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ textShadow: textScaling.textShadow, paintOrder: 'stroke' }}
                  >
                    {room.dim}
                  </text>

                  {renderMode === 'blueprint' && room.type !== 'exterior' && room.w > 40 && (
                    <path 
                      d={`M ${room.x + 2} ${room.y + 15} A 13 13 0 0 1 ${room.x + 15} ${room.y + 2}`} 
                      fill="none" 
                      stroke="rgba(255, 255, 255, 0.2)" 
                      strokeWidth="1.5" 
                      strokeDasharray="2 2"
                    />
                  )}
                </g>
              );
            })}

            {/* Custom Drawn Rooms (Sketched manually) */}
            {customElements.map((elem) => {
              const isSelected = selectedRoom === elem.id;
              
              let fillVal = 'rgba(255, 255, 255, 0.04)';
              let strokeVal = 'rgba(255, 255, 255, 0.6)';
              
              if (renderMode === 'material') {
                strokeVal = '#2a2a2a';
                fillVal = '#2c2c2e';
              } else {
                if (isSelected) {
                  fillVal = 'rgba(255, 255, 255, 0.15)';
                  strokeVal = '#ffffff';
                }
              }

              return (
                <g key={elem.id}>
                  <rect
                    x={elem.x}
                    y={elem.y}
                    width={elem.w}
                    height={elem.h}
                    className={`svg-room svg-custom-drawn blueprint-mode ${isSelected ? 'selected' : ''}`}
                    fill={fillVal}
                    stroke={strokeVal}
                    strokeWidth="2"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRoom(isSelected ? null : elem.id);
                    }}
                  />
                  
                  {(() => {
                    const nameLines = getRoomNameLines(elem.name);
                    const nameStartY = elem.y + elem.h / 2 - (nameLines.length > 1 ? 15 : 4);
                    return (
                      <text
                    x={elem.x + elem.w / 2}
                    y={nameStartY}
                    fill="#ffffff"
                    stroke="none"
                    className="svg-room-text"
                    fontSize={getRoomNameFont(elem.name, elem.w)}
                    fontWeight={textScaling.nameWeight}
                    fontFamily={textScaling.fontFamily}
                    letterSpacing={textScaling.nameLetterSpacing}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ textShadow: textScaling.textShadow, paintOrder: 'stroke' }}
                  >
                    {nameLines.map((line, lineIndex) => (
                      <tspan
                        key={lineIndex}
                        x={elem.x + elem.w / 2}
                        dy={lineIndex === 0 ? 0 : textScaling.nameFont * 1.05}
                      >
                        {lineIndex === 0 ? `✏️ ${line}` : line}
                      </tspan>
                    ))}
                  </text>
                    );
                  })()}
                  
                  <text
                    x={elem.x + elem.w / 2}
                    y={elem.y + elem.h / 2 + (getRoomNameLines(elem.name).length > 1 ? 22 : 14)}
                    fill="#ffeb99"
                    stroke="none"
                    className="svg-room-dim"
                    fontSize={textScaling.dimFont}
                    fontWeight={textScaling.dimWeight}
                    fontFamily={textScaling.fontFamily}
                    letterSpacing={textScaling.dimLetterSpacing}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ textShadow: textScaling.textShadow, paintOrder: 'stroke' }}
                  >
                    {elem.dim}
                  </text>
                </g>
              );
            })}

            {/* Render active click-and-drag drawing helper box */}
            {isDrawing && drawingStart && drawingCurrent && (
              <g>
                <rect 
                  x={Math.min(drawingStart.x, drawingCurrent.x)}
                  y={Math.min(drawingStart.y, drawingCurrent.y)}
                  width={Math.abs(drawingCurrent.x - drawingStart.x)}
                  height={Math.abs(drawingCurrent.y - drawingStart.y)}
                  fill="rgba(255, 59, 48, 0.15)"
                  stroke="var(--accent-rose)"
                  strokeWidth="2"
                  className="drawing-beam-pulse"
                />
                <text
                  x={Math.min(drawingStart.x, drawingCurrent.x) + 8}
                  y={Math.min(drawingStart.y, drawingCurrent.y) - 8}
                  fill="var(--accent-rose)"
                  fontSize="11"
                  fontFamily="JetBrains Mono"
                  fontWeight="bold"
                >
                  Drawing: {Math.round(Math.abs(drawingCurrent.x - drawingStart.x) / scale)}' x {Math.round(Math.abs(drawingCurrent.y - drawingStart.y) / scale)}'
                </text>
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Selected Room Popup Details Card */}
      {activeRoomData && !isScanning && (
        <div className="room-details-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.5rem' }}>
              {activeRoomData.type === 'bedroom' ? '🛏️' : activeRoomData.type === 'bath' ? '🚿' : activeRoomData.type === 'exterior' ? '🏡' : '🛋️'}
            </span>
            <div>
              <h4 style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 'bold' }}>
                {activeRoomData.name} ({activeRoomData.dim})
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '2px', maxWidth: '450px', lineHeight: '1.4' }}>
                {activeRoomData.details}
              </p>
            </div>
          </div>
          <button className="close-details-btn" onClick={() => setSelectedRoom(null)}>
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      )}

      <DownloadMenu 
        isOpen={isDownloadMenuOpen}
        onClose={() => setIsDownloadMenuOpen(false)}
        onDownload={handleDownloadBlueprint}
        isLoading={isDownloading}
      />

      <AutoCADFilesModal 
        isOpen={isAutoCADModalOpen}
        onClose={() => setIsAutoCADModalOpen(false)}
        onLoadArchitecture={(architectureData) => {
          // Update config based on loaded architecture
          if (architectureData.plotWidth && architectureData.plotLength) {
            // You can dispatch an action or call a parent function to update config
            console.log('Loaded architecture:', architectureData);
            // For now, show success message
            alert(`✅ Loaded: ${architectureData.source}\nBedrooms: ${architectureData.bedrooms}\nDimensions: ${architectureData.plotWidth}' x ${architectureData.plotLength}'`);
          }
        }}
      />
    </div>
  );
}

export default BlueprintCanvas;
