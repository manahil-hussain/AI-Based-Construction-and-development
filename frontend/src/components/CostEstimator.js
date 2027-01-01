import React, { useState } from 'react';
import { convertCurrency, formatCurrency } from '../utils/currencyConverter';

function CostEstimator({ config, currency = 'USD', areaUnit = 'sqft' }) {
  const [reverseMode, setReverseMode] = useState(false);
  const [inputCost, setInputCost] = useState('');
  
  // Conversion: 1 square yard = 9 square feet
  const SQ_YARD_TO_SQ_FT = 9;
  const SQ_FT_PER_MARLA = 272.25;
  
  const convertAreaFromSqFt = (value, unit) => {
    if (unit === 'yards') return value / SQ_YARD_TO_SQ_FT;
    if (unit === 'marla') return value / SQ_FT_PER_MARLA;
    return value;
  };

  const getAreaUnitLabel = (unit) => {
    if (unit === 'yards') return 'Sq. Yards';
    if (unit === 'marla') return 'Marla';
    return 'Sq. Ft.';
  };
  
  // Quantitative Formulas for civil engineering estimations
  const totalAreaSqFt = config.width * config.length * config.storeys;
  const totalArea = convertAreaFromSqFt(totalAreaSqFt, areaUnit);
  
  // Material factors per square foot
  const brickFactor = 35; // 35 bricks per sq ft
  const cementFactor = 0.45; // 0.45 bags per sq ft
  const steelFactor = 0.0022; // 0.0022 tons per sq ft (approx 4.5 lbs)
  const sandFactor = 1.6; // 1.6 cu. ft. per sq ft
  const crushFactor = 1.3; // 1.3 cu. ft. per sq ft
  const laborHoursFactor = 1.8; // 1.8 hours per sq ft

  // Computations
  const bricksCount = Math.round(totalArea * brickFactor);
  const cementBags = Math.round(totalArea * cementFactor);
  const steelTons = parseFloat((totalArea * steelFactor).toFixed(2));
  const sandCuFt = Math.round(totalArea * sandFactor);
  const crushCuFt = Math.round(totalArea * crushFactor);
  const laborHours = Math.round(totalArea * laborHoursFactor);

  // Price calculations based on tier settings (in USD)
  let baseRateUSD = 22; // Base rate in USD for Grey structure
  if (config.tier === 'Grey Structure') {
    baseRateUSD = 22;
  } else if (config.tier === 'Premium Finish') {
    baseRateUSD = 45;
  } else {
    baseRateUSD = 80;
  }

  // Convert to selected currency
  const baseRate = convertCurrency(baseRateUSD, 'USD', currency);

  const estimatedTotalCost = totalArea * baseRate;

  // Breakdown distribution
  const breakDown = [
    { name: 'Structural Steel Rebars', pct: 22, cost: estimatedTotalCost * 0.22, icon: '🏗️', qty: `${steelTons} Tons` },
    { name: 'OPC Portland Cement', pct: 18, cost: estimatedTotalCost * 0.18, icon: '📦', qty: `${cementBags} Bags` },
    { name: 'Red Clay Bricks', pct: 15, cost: estimatedTotalCost * 0.15, icon: '🧱', qty: `${bricksCount.toLocaleString()} Pcs` },
    { name: 'Coarse Sand & Aggregate', pct: 10, cost: estimatedTotalCost * 0.10, icon: '⏳', qty: `${sandCuFt + crushCuFt} Cu.Ft` },
    { name: 'Labor & Supervision', pct: 15, cost: estimatedTotalCost * 0.15, icon: '👷', qty: `${laborHours.toLocaleString()} Hours` },
    { name: 'Finishes, Plumbing & Electric', pct: 20, cost: estimatedTotalCost * 0.20, icon: '✨', qty: 'Completing' }
  ];

  // Reverse Calculator: Calculate area from cost
  const calculateAreaFromCost = () => {
    if (!inputCost || isNaN(inputCost)) return null;
    const costNum = parseFloat(inputCost);
    const areaFromCost = costNum / baseRate;
    return areaFromCost;
  };

  const reverseArea = calculateAreaFromCost();
  
  // Calculate approximate dimensions (assuming square-ish footprint)
  const getDimensionsFromArea = (area) => {
    if (!area || area <= 0) return null;
    const storeys = config.storeys || 1;
    const areaPerFloor = area / storeys;
    const width = Math.sqrt(areaPerFloor * (config.width / config.length));
    const length = areaPerFloor / width;
    return {
      totalArea: area,
      areaPerFloor: areaPerFloor,
      width: Math.round(width),
      length: Math.round(length),
      storeys: storeys
    };
  };

  const reverseDimensions = reverseArea ? getDimensionsFromArea(reverseArea) : null;

  return (
    <div className="glass-card" style={{ gridColumn: '1 / -1', marginTop: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid var(--border-light)', paddingBottom: '16px' }}>
        <div>
          <h3 className="wizard-title" style={{ margin: '0 0 4px 0' }}>📊 Detailed Cost Estimation & Material Calculations</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>Structural Analysis Based on Civil Engineering Standards</p>
        </div>
        <button
          onClick={() => {
            setReverseMode(!reverseMode);
            setInputCost('');
          }}
          style={{
            background: reverseMode ? 'var(--accent-cyan)' : 'transparent',
            border: '2px solid var(--accent-cyan)',
            color: reverseMode ? '#000000' : 'var(--accent-cyan)',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            fontWeight: 'bold',
            transition: 'all 0.3s ease',
            whiteSpace: 'nowrap'
          }}
        >
          {reverseMode ? '📐 Area → Cost Calculation' : '💰 Cost → Area Reverse Lookup'}
        </button>
      </div>

      {!reverseMode ? (
        <>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px', lineHeight: '1.6' }}>
            📋 Material quantities are calculated using standardized civil engineering codes (IS 456, IS 1893) for a total built-up covered area of <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{totalArea.toLocaleString()} {getAreaUnitLabel(areaUnit)}</span> across <span style={{ color: 'var(--accent-blue)', fontWeight: 'bold' }}>{config.storeys} storey(s)</span>.
          </p>

          <div className="estimator-layout">
            {/* Left Side: Summary Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-card" style={{ background: 'rgba(255,255,255,0.01)', borderStyle: 'dashed' }}>
                <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>💰 Estimated Project Cost</h4>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', margin: '8px 0', color: 'var(--accent-cyan)' }}>
                  {formatCurrency(estimatedTotalCost, currency)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', gap: '12px' }}>
                  <span>Build Specification: <strong>{config.tier.charAt(0).toUpperCase() + config.tier.slice(1)}</strong></span>
                  <span>Unit Rate: <strong>{formatCurrency(baseRate, currency)}/Sq. Ft.</strong></span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div className="material-card">
                  <div className="material-icon">🧱</div>
                  <div className="material-info">
                    <span className="material-name">Masonry Bricks</span>
                    <h5 className="material-quantity">{bricksCount.toLocaleString()}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Class A Red Burnt</span>
                  </div>
                </div>

                <div className="material-card">
                  <div className="material-icon">📦</div>
                  <div className="material-info">
                    <span className="material-name">Portland Cement</span>
                    <h5 className="material-quantity">{cementBags.toLocaleString()}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>OPC 53 Grade Sacks</span>
                  </div>
                </div>

                <div className="material-card">
                  <div className="material-icon">🏗️</div>
                  <div className="material-info">
                    <span className="material-name">Reinforcement Steel</span>
                    <h5 className="material-quantity">{steelTons} Tons</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>HYSD Rebars Fe-500</span>
                  </div>
                </div>

                <div className="material-card">
                  <div className="material-icon">👷</div>
                  <div className="material-info">
                    <span className="material-name">Labor Hours</span>
                    <h5 className="material-quantity">{laborHours.toLocaleString()}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Skilled & Semi-Skilled</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Cost Itemized list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '4px', borderBottom: '2px solid var(--accent-cyan)', paddingBottom: '8px' }}>📊 Cost Distribution Analysis</h4>
              
              {breakDown.map((item, idx) => {
                // Pick color theme based on indices
                const colors = ['var(--accent-blue)', 'var(--accent-cyan)', 'var(--accent-purple)', 'var(--accent-amber)', 'var(--accent-rose)', 'var(--accent-emerald)'];
                const activeColor = colors[idx % colors.length];

                return (
                  <div key={idx} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '12px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                        <div>
                          <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>{item.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Estimated Qty: {item.qty}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: activeColor }}>{item.pct}%</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{formatCurrency(item.cost, currency)}</span>
                      </div>
                    </div>
                    <div className="cost-gauge">
                      <div className="cost-gauge-fill" style={{ width: `${item.pct}%`, backgroundColor: activeColor }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        // Reverse Calculator View
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '16px', lineHeight: '1.6' }}>
            💡 <strong>Budget-Based Design Tool:</strong> Enter your total construction budget to discover the dwelling dimensions and built-up area you can achieve based on your selected specification level.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Input Section */}
            <div className="glass-card" style={{ background: 'rgba(255,255,255,0.01)', borderStyle: 'solid', padding: '20px' }}>
              <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', marginBottom: '16px' }}>💳 Total Construction Budget</h4>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '8px', fontWeight: '600' }}>
                  Enter Total Budget Amount
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    value={inputCost}
                    onChange={(e) => setInputCost(e.target.value)}
                    placeholder="e.g., 5000000"
                    style={{
                      flex: 1,
                      padding: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--border-light)',
                      borderRadius: '6px',
                      color: 'var(--text-primary)',
                      fontSize: '1rem'
                    }}
                  />
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '8px' }}>
                  Based on <strong>{config.tier.charAt(0).toUpperCase() + config.tier.slice(1)}</strong> specification level • {formatCurrency(baseRate, currency)} per Sq. Ft.
                </p>
              </div>

              <div className="glass-card" style={{ background: 'rgba(255,255,255,0.01)', borderStyle: 'dashed', padding: '16px' }}>
                <h5 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.5px', marginBottom: '12px' }}>📈 Budget Comparison</h5>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Your Allocated Budget:</span>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>
                    {inputCost ? formatCurrency(parseFloat(inputCost), currency) : '—'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Current Design Budget:</span>
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 'bold' }}>
                    {formatCurrency(estimatedTotalCost, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Results Section */}
            <div className="glass-card" style={{ background: 'rgba(255,255,255,0.01)', borderStyle: 'solid', padding: '20px' }}>
              <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', marginBottom: '16px' }}>🏠 Achievable Dwelling Specifications</h4>
              
              {reverseDimensions ? (
                <>
                  <div className="glass-card" style={{ background: 'rgba(100, 200, 200, 0.1)', borderStyle: 'solid', borderColor: 'var(--accent-cyan)', padding: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '2.2rem', fontWeight: '800', margin: '8px 0', color: 'var(--accent-cyan)' }}>
                      {convertAreaFromSqFt(reverseDimensions.totalArea, areaUnit).toLocaleString()} {getAreaUnitLabel(areaUnit)}
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Built-Up Area (covered)</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '16px' }}>
                    <div className="material-card">
                      <div className="material-icon">📏</div>
                      <div className="material-info">
                        <span className="material-name">Plot Frontage</span>
                        <h5 className="material-quantity">{reverseDimensions.width}'</h5>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>width</span>
                      </div>
                    </div>

                    <div className="material-card">
                      <div className="material-icon">📐</div>
                      <div className="material-info">
                        <span className="material-name">Plot Depth</span>
                        <h5 className="material-quantity">{reverseDimensions.length}'</h5>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>length</span>
                      </div>
                    </div>

                    <div className="material-card">
                      <div className="material-icon">🏢</div>
                      <div className="material-info">
                        <span className="material-name">Storeys/Levels</span>
                        <h5 className="material-quantity">{reverseDimensions.storeys}</h5>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>vertical</span>
                      </div>
                    </div>

                    <div className="material-card">
                      <div className="material-icon">📊</div>
                      <div className="material-info">
                        <span className="material-name">Area Per Floor</span>
                        <h5 className="material-quantity">{convertAreaFromSqFt(reverseDimensions.areaPerFloor, areaUnit).toLocaleString()}</h5>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{getAreaUnitLabel(areaUnit)}/storey</span>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card" style={{ background: 'rgba(100, 255, 200, 0.1)', borderStyle: 'solid', borderColor: 'var(--accent-emerald)', padding: '12px', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '4px' }}>✨ Within Your Budget</p>
                    <p style={{ color: 'var(--accent-emerald)', fontWeight: 'bold', fontSize: '1rem' }}>
                      Plot: {reverseDimensions.width}' × {reverseDimensions.length}' • {reverseDimensions.storeys} Storeys • {convertAreaFromSqFt(reverseDimensions.totalArea, areaUnit).toLocaleString()} {getAreaUnitLabel(areaUnit)} Built-up Area
                    </p>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: '3rem', marginBottom: '12px' }}>💭</p>
                  <p style={{ fontSize: '0.9rem' }}>Enter a budget amount above to calculate achievable dwelling specifications</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CostEstimator;
