import React from 'react';

function Wizard({ config, setConfig, onGenerate, isGenerating }) {
  const updateConfig = (key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const toggleSpecialRoom = (roomKey) => {
    setConfig(prev => ({
      ...prev,
      specialRooms: {
        ...prev.specialRooms,
        [roomKey]: !prev.specialRooms[roomKey]
      }
    }));
  };

  return (
    <div className="config-sidebar">
      <div className="glass-card">
        <h3 className="wizard-title">Design Parameters</h3>

        {/* Storeys Selector */}
        <div className="input-group">
          <label>Number of Storeys</label>
          <div className="chip-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {[1, 2, 3].map(s => (
              <button 
                key={s}
                className={`chip-btn ${config.storeys === s ? 'active' : ''}`}
                onClick={() => updateConfig('storeys', s)}
                style={{ justifyContent: 'center' }}
              >
                {s === 1 ? 'Single' : s === 2 ? 'Double' : 'Triple'}
              </button>
            ))}
          </div>
        </div>

        {/* Bedrooms Counter */}
        <div className="input-group">
          <label>Bedrooms Required</label>
          <div className="counter-group">
            <button 
              className="counter-btn"
              disabled={config.bedrooms <= 1}
              onClick={() => updateConfig('bedrooms', config.bedrooms - 1)}
            >-</button>
            <span className="counter-val">{config.bedrooms} Beds</span>
            <button 
              className="counter-btn"
              disabled={config.bedrooms >= 5}
              onClick={() => updateConfig('bedrooms', config.bedrooms + 1)}
            >+</button>
          </div>
        </div>

        {/* Build Quality */}
        <div className="input-group">
          <label>Construction Tier</label>
          <div className="chip-grid">
            {['Grey Structure', 'Premium Finish', 'Luxury Elite'].map(tier => (
              <button 
                key={tier}
                className={`chip-btn ${config.tier === tier ? 'active' : ''}`}
                onClick={() => updateConfig('tier', tier)}
              >
                {tier === 'Grey Structure' ? '🧱 ' : tier === 'Premium Finish' ? '✨ ' : '💎 '}
                {tier.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card">
        <h3 className="wizard-title">Room Checklist</h3>
        <div className="chip-grid" style={{ gridTemplateColumns: '1fr' }}>
          <button 
            className={`chip-btn ${config.specialRooms.drawingRoom ? 'active' : ''}`}
            onClick={() => toggleSpecialRoom('drawingRoom')}
          >
            🛋️ Drawing Room (Entrance)
          </button>
          <button 
            className={`chip-btn ${config.specialRooms.attachedBaths ? 'active' : ''}`}
            onClick={() => toggleSpecialRoom('attachedBaths')}
          >
            🚿 Attached Washrooms
          </button>
          <button 
            className={`chip-btn ${config.specialRooms.openKitchen ? 'active' : ''}`}
            onClick={() => toggleSpecialRoom('openKitchen')}
          >
            🍳 Open American Kitchen
          </button>
          <button 
            className={`chip-btn ${config.specialRooms.lawn ? 'active' : ''}`}
            onClick={() => toggleSpecialRoom('lawn')}
          >
            🏡 Front Lawn / Ventilation Open
          </button>
          <button 
            className={`chip-btn ${config.specialRooms.garage ? 'active' : ''}`}
            onClick={() => toggleSpecialRoom('garage')}
          >
            🚗 Car Garage (Porch)
          </button>
        </div>

        <button 
          className="generate-btn" 
          onClick={onGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin" style={{ width: '18px', height: '18px', border: '2px solid', borderTopColor: 'transparent', borderRadius: '50%' }} viewBox="0 0 24 24"></svg>
              Architecting Blueprint...
            </>
          ) : (
            <>
              <span style={{ fontSize: '1.1rem' }}>📐</span>
              Generate AI Blueprint
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default Wizard;
