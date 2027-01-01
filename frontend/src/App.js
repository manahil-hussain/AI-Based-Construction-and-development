import React, { useState, useEffect, useCallback } from 'react';
import BlueprintCanvas from './components/BlueprintCanvas';
import CostEstimator from './components/CostEstimator';
import EcoAudit from './components/EcoAudit';
import RenderViewer from './components/RenderViewer';
import LandingPage from './components/LandingPage';
import ActivityViewer from './components/ActivityViewer';
import { logActivity, ACTIVITY_TYPES } from './utils/activityTracker';

const getVisitorId = () => {
  let visitorId = sessionStorage.getItem('archie_visitor_id');
  if (!visitorId) {
    visitorId = `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem('archie_visitor_id', visitorId);
  }
  return visitorId;
};

function App() {
  const [showDashboard, setShowDashboard] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [areaUnit, setAreaUnit] = useState('sqft');
  const [targetCost, setTargetCost] = useState('');

  const handleLaunchStudio = () => {
    setShowDashboard(true);
  };

  // Reset scroll position and manage body overflow when switching pages
  useEffect(() => {
    window.scrollTo(0, 0);
    if (showDashboard) {
      document.documentElement.classList.add('dashboard-active');
      document.body.classList.add('dashboard-active');
      logActivity(ACTIVITY_TYPES.VISIT_DASHBOARD);
    } else {
      document.documentElement.classList.remove('dashboard-active');
      document.body.classList.remove('dashboard-active');
      logActivity(ACTIVITY_TYPES.VISIT_LANDING);
    }

    return () => {
      document.documentElement.classList.remove('dashboard-active');
      document.body.classList.remove('dashboard-active');
    };
  }, [showDashboard]);

  useEffect(() => {
    document.documentElement.classList.remove('theme-light');
    document.documentElement.classList.add('theme-dark');
  }, []);

  // Track initial site visit
  useEffect(() => {
    logActivity(ACTIVITY_TYPES.VISIT_SITE, { 
      page: 'landing',
      timestamp: new Date().toISOString()
    });
  }, []);

  const [activeTab, setActiveTab] = useState('blueprint');
  
  const handleTabSwitch = (tabName) => {
    setActiveTab(tabName);
    logActivity(ACTIVITY_TYPES.SWITCH_TAB, { tab: tabName });
  };

  const [activeFloor, setActiveFloor] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [config, setConfig] = useState({
    width: 30,
    length: 60,
    storeys: 2,
    bedrooms: 2,
    tier: 'Premium Finish',
    specialRooms: {
      drawingRoom: true,
      attachedBaths: true,
      openKitchen: true,
      lawn: true,
      garage: true
    }
  });

  const [customElements, setCustomElements] = useState([
    {
      id: 'default-pool',
      name: 'Signature Water Feature',
      x: 80,
      y: 320,
      w: 80,
      h: 60,
      dim: "13' x 10'",
      type: 'exterior',
      details: 'Custom minimalist overflow shallow pool deck added manually.'
    }
  ]);

  const [drawingMode, setDrawingMode] = useState('none');

  const [customOverrides] = useState({
    drawingRoomSizeMultiplier: 1.0,
    bedroomSizeMultiplier: 1.0,
    loungeSizeMultiplier: 1.0,
    swimmingPoolAdded: false,
    ecoAuditTriggered: false
  });

  const [, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Welcome to ARCHIE! I'm Archie, your automated AI design assistant. Based on standard regulatory codes, I have prepared a preliminary double-story blueprint for your 30' x 60' plot. Feel free to tweak inputs or ask me to modify layouts in plain English!"
    }
  ]);

  const totalPlotArea = config.width * config.length;
  
  const formatArea = (sqft) => {
    if (areaUnit === 'yards') {
      return `${(sqft / 9).toLocaleString(undefined, { maximumFractionDigits: 2 })} Sq. Yards`;
    }
    if (areaUnit === 'marla') {
      return `${(sqft / 272.25).toLocaleString(undefined, { maximumFractionDigits: 2 })} Marla`;
    }
    return `${sqft.toLocaleString()} Sq. Ft.`;
  };

  const submitReport = useCallback((type = 'USER_SELECTION', budget = null, selectionOverride = null) => {
    const selections = selectionOverride || {
      activeTab,
      currency,
      areaUnit,
      config,
      activeFloor,
      customElements
    };
    fetch('/api/admin/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: getVisitorId(), type, budget, selections })
    }).catch(() => {});
  }, [activeTab, currency, areaUnit, config, activeFloor, customElements]);

  useEffect(() => {
    const timer = setTimeout(() => submitReport('USER_SELECTION'), 900);
    return () => clearTimeout(timer);
  }, [submitReport, config, activeTab, activeFloor, currency, areaUnit, customElements]);

  return (
    <div className={`app-global-wrapper ${showDashboard ? 'dashboard-active' : ''}`}>
      {/* Navbar - only visible when logged in */}
      <header className="landing-navbar">
        <div className="landing-logo" style={{ cursor: 'pointer' }} onClick={() => setShowDashboard(false)}>
          <div className="landing-logo-icon">
            <img src="/logo.PNG" alt="Archie Logo" className="landing-logo-img" />
          </div>
          <div>
            <span className="landing-logo-title">ARCHIE</span>
            <span className="landing-logo-subtitle">GEN-AI ARCHITECTURE</span>
          </div>
        </div>
        <nav className="landing-nav-links">
          <a href="#hero" onClick={() => setShowDashboard(false)}>Home</a>
          <a href="#gallery" onClick={() => setShowDashboard(false)}>Concept Gallery</a>
          <a href="#features" onClick={() => setShowDashboard(false)}>Features</a>
          <a href="#contact" onClick={() => setShowDashboard(false)}>Contact Consultation</a>
        </nav>
        {showDashboard ? (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button 
              className="landing-cta-btn" 
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#ffffff' }} 
              onClick={() => setShowDashboard(false)}
            >
              ↩ Back to Home
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button className="landing-cta-btn" onClick={() => setShowDashboard(true)}>
              Launch Studio ⚡
            </button>
          </div>
        )}
      </header>

      {/* Landing Page or Dashboard */}
      {!showDashboard ? (
        <LandingPage onLaunch={handleLaunchStudio} hideNavbar={true} />
      ) : (
        <div className="app-container">
          {/* 1. Left Sidebar Navigation & Controls */}
          <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <div className="logo-section" style={{ cursor: 'pointer' }} onClick={() => setShowDashboard(false)}>
              <div className="logo-icon">
                <img src="/logo.PNG" alt="Archie Logo" className="dashboard-logo-img" />
              </div>
              <div>
                <h1>ARCHIE</h1>
                <span className="logo-subtitle">Studio Workspace</span>
              </div>
            </div>

            <nav className="nav-menu">
              <button 
                className={`nav-item ${activeTab === 'blueprint' ? 'active' : ''}`}
                onClick={() => {
                  handleTabSwitch('blueprint');
                  setMobileMenuOpen(false);
                }}
              >
                📐 Blueprint Workspace
              </button>
              
              <button 
                className={`nav-item ${activeTab === 'costs' ? 'active' : ''}`}
                onClick={() => {
                  handleTabSwitch('costs');
                  setMobileMenuOpen(false);
                }}
              >
                📊 Quantities & Costing
                <span className="nav-badge">Live</span>
              </button>

              <button 
                className={`nav-item ${activeTab === 'eco' ? 'active' : ''}`}
                onClick={() => {
                  handleTabSwitch('eco');
                  setMobileMenuOpen(false);
                }}
              >
                🍃 Eco-Sustainable Audit
              </button>

              <button 
                className={`nav-item ${activeTab === 'renders' ? 'active' : ''}`}
                onClick={() => {
                  handleTabSwitch('renders');
                  setMobileMenuOpen(false);
                }}
              >
                🏠 AI 3D Renders
              </button>

              <button 
                className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`}
                onClick={() => {
                  handleTabSwitch('activity');
                  setMobileMenuOpen(false);
                }}
              >
                📊 Activity Log
              </button>
            </nav>
          </aside>

          {/* Mobile Menu Overlay */}
          {mobileMenuOpen && (
            <div 
              className="mobile-menu-overlay"
              onClick={() => setMobileMenuOpen(false)}
            ></div>
          )}

          {/* 2. Center Panel */}
          <main className="main-content">
            <header className="header">
              <div className="header-title-area">
                <h2 className="text-gradient-cyan">
                  {activeTab === 'blueprint' && 'Interactive Floor Planner'}
                  {activeTab === 'costs' && 'Quantity Estimation Engine'}
                  {activeTab === 'eco' && 'Environmental Auditing System'}
                  {activeTab === 'renders' && '3D External Concept Renders'}
                  {activeTab === 'activity' && 'User Activity Analytics'}
                </h2>
              </div>

              <div className="project-stats">
                <div className="stat-item">
                  <span className="stat-label">Plot Footprint</span>
                  <span className="stat-value" style={{ fontSize: '0.9rem' }}>{formatArea(totalPlotArea)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Floor Levels</span>
                  <span className="stat-value">{config.storeys} Storeys</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Design Preset</span>
                  <span className="stat-value" style={{ color: 'var(--accent-cyan)' }}>
                    {config.tier.split(' ')[0]} Finish
                  </span>
                </div>
                {(activeTab === 'costs' || activeTab === 'blueprint') && (
                  <>
                    <div className="stat-item">
                      <span className="stat-label">Currency</span>
                      <select 
                        value={currency} 
                        onChange={(e) => setCurrency(e.target.value)}
                        style={{
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-light)',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="USD">$ USD</option>
                        <option value="PKR">₨ PKR</option>
                        <option value="GBP">£ GBP</option>
                      </select>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Area Unit</span>
                      <select 
                        value={areaUnit} 
                        onChange={(e) => setAreaUnit(e.target.value)}
                        style={{
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-light)',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="sqft">Sq. Ft.</option>
                        <option value="yards">Sq. Yards</option>
                        <option value="marla">Marla</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </header>

            {activeTab === 'blueprint' && (
              <div className="center-panel">
                <BlueprintCanvas 
                  config={config} 
                  customOverrides={customOverrides}
                  selectedRoom={selectedRoom}
                  setSelectedRoom={setSelectedRoom}
                  activeFloor={activeFloor}
                  setActiveFloor={setActiveFloor}
                  customElements={customElements}
                  setCustomElements={setCustomElements}
                  drawingMode={drawingMode}
                  setDrawingMode={setDrawingMode}
                  areaUnit={areaUnit}
                />
              </div>
            )}

            {activeTab === 'costs' && (
              <div className="panel-content">
                <CostEstimator config={config} currency={currency} areaUnit={areaUnit} />
              </div>
            )}

            {activeTab === 'eco' && (
              <div className="panel-content">
                <EcoAudit config={config} customOverrides={customOverrides} />
              </div>
            )}

            {activeTab === 'renders' && (
              <div className="panel-content">
                <RenderViewer config={config} customOverrides={customOverrides} />
              </div>
            )}

            {activeTab === 'activity' && (
              <ActivityViewer />
            )}
          </main>

          {/* 3. Right Sidebar - Plot Dimension & Chat */}
          <aside className="right-panel">
            {/* Plot Dimension Card */}
            <div className="glass-card" style={{ marginBottom: '16px' }}>
              <h3 className="wizard-title">Plot Dimension</h3>
              
              {/* Width Slider */}
              <div className="input-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Plot Width (Frontage)</label>
                  <span className="dimension-badge">{config.width} ft</span>
                </div>
                <div className="range-inputs">
                  <input 
                    type="range" 
                    min="25" 
                    max="60" 
                    value={config.width} 
                    onChange={(e) => setConfig({...config, width: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              {/* Length Slider */}
              <div className="input-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Plot Length (Depth)</label>
                  <span className="dimension-badge">{config.length} ft</span>
                </div>
                <div className="range-inputs">
                  <input 
                    type="range" 
                    min="40" 
                    max="100" 
                    value={config.length} 
                    onChange={(e) => setConfig({...config, length: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '-8px' }}>
                Total Area: <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{config.width * config.length} Sq. Ft.</span>
              </div>

              {/* Number of Stories Selector */}
              <div className="input-group" style={{ marginTop: '16px' }}>
                <label style={{ marginBottom: '8px', display: 'block' }}>Number of Stories</label>
                <div className="chip-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                  {[1, 2, 3, 4].map(s => (
                    <button 
                      key={s}
                      className={`chip-btn ${config.storeys === s ? 'active' : ''}`}
                      onClick={() => {
                        setConfig({...config, storeys: s});
                        setActiveFloor(1);
                      }}
                      style={{ 
                        justifyContent: 'center',
                        padding: '10px 8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold'
                      }}
                    >
                      {s === 1 ? 'G+0' : s === 2 ? 'G+1' : s === 3 ? 'G+2' : 'G+3'}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
                  Selected: {config.storeys === 1 ? 'Single Story' : config.storeys === 2 ? 'Double Story' : config.storeys === 3 ? 'Triple Story' : 'Quad Story'}
                </p>
              </div>

              {/* Cost-Based Architecture Generation */}
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                <div className="custom-draw-title">
                  💰 Generate from Budget
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Enter target cost to auto-generate architecture</p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="number" 
                    placeholder="Enter cost..."
                    value={targetCost}
                    onChange={(e) => setTargetCost(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-light)',
                      borderRadius: '6px',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem'
                    }}
                  />
                  <button 
                    className="custom-draw-btn"
                    onClick={() => {
                      if (targetCost && !isNaN(targetCost)) {
                        const costNum = parseFloat(targetCost);
                        const baseRate = config.tier === 'Grey Structure' ? 22 : config.tier === 'Premium Finish' ? 45 : 80;
                        const estimatedArea = costNum / baseRate;
                        const areaPerFloor = estimatedArea / config.storeys;
                        
                        const ratio = config.width / config.length;
                        const newLength = Math.sqrt(areaPerFloor / ratio);
                        const newWidth = newLength * ratio;
                        
                        const updatedConfig = {
                          ...config,
                          width: Math.round(newWidth),
                          length: Math.round(newLength)
                        };
                        setConfig(updatedConfig);
                        submitReport('BUDGET_SUBMISSION', {
                          targetCost: costNum,
                          currency,
                          estimatedArea: Math.round(estimatedArea)
                        }, {
                          activeTab,
                          currency,
                          areaUnit,
                          config: updatedConfig,
                          activeFloor,
                          customElements
                        });
                        
                        setMessages(prev => [
                          ...prev,
                          {
                            id: Date.now(),
                            sender: 'bot',
                            text: `✅ Architecture regenerated from budget! New dimensions: ${Math.round(newWidth)}' x ${Math.round(newLength)}' (${formatArea(Math.round(estimatedArea))} total). Blueprint updated!`
                          }
                        ]);
                      }
                    }}
                    style={{ fontSize: '0.85rem', padding: '8px 12px', width: 'auto' }}
                  >
                    🔄 Generate
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}

export default App;
