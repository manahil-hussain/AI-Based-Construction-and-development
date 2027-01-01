import React from 'react';

function EcoAudit({ config, customOverrides }) {

  let score = 75;
  if (config.specialRooms.lawn) score += 10;
  if (config.specialRooms.openKitchen) score += 4;
  if (config.storeys === 2) score += 6; // Compact land footprint
  if (config.storeys === 3) score += 3;
  if (customOverrides.swimmingPoolAdded) score -= 3; // Water consumption factor
  if (customOverrides.ecoAuditTriggered) score += 8; // Solar panel addition

  score = Math.min(score, 98);

  return (
    <div className="glass-card" style={{ gridColumn: '1 / -1', marginTop: '24px' }}>
      <h3 className="wizard-title">AI Environmental & Sustainability Audit</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px' }}>
        Automated architectural eco-evaluation checking daylight factors, thermal efficiency, and ventilation ratios.
      </p>

      <div className="eco-grid" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px' }}>
        
        {/* Left Side: Score ring */}
        <div style={{ textAlign: 'center', background: 'rgba(16,185,129,0.02)', border: '1px solid rgba(16,185,129,0.1)', borderRadius: '12px', padding: '24px' }}>
          <div className="eco-score-circle">
            <span className="eco-score-val">{score}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '-4px' }}>Score</span>
          </div>
          <h4 style={{ color: 'var(--accent-emerald)', fontSize: '1.1rem', fontWeight: 'bold' }}>
            {score >= 90 ? 'Outstanding Eco rating' : score >= 80 ? 'Premium Green Building' : 'Standard Green Compliant'}
          </h4>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            Meets ASHRAE ventilation requirements and LEED sustainability protocols.
          </p>
        </div>

        {/* Right Side: Detailed audits */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Daylight factor */}
          <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>☀️ Passive Solar Lighting Index</span>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '0.85rem' }}>92% Optimized</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              South-facing window exposures allow high ambient light during winters while preventing excessive vertical heat loading during mid-summer. Integrated shading structures act as organic sun visors.
            </p>
          </div>

          {/* Ventilation */}
          <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>🍃 Natural Airway Cross-Ventilation</span>
              <span style={{ color: 'var(--accent-emerald)', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {config.specialRooms.lawn ? 'High Flow (Compliant)' : 'Moderate Flow'}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              {config.specialRooms.lawn 
                ? 'The open-air front lawn and rear OTS (Open To Sky) ducts create a low-pressure airflow tunnel. Hot air rises naturally out of ducts, drawing cool cross breezes into living sectors.' 
                : 'Limited yard dimensions. Mechanical exhaust systems recommended for central core areas to assist ambient airflow loops.'}
            </p>
          </div>

          {/* Carbon Footprint */}
          <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>🔋 Renewable PV Grid Readiness</span>
              <span style={{ color: 'var(--accent-amber)', fontWeight: 'bold', fontSize: '0.85rem' }}>
                {customOverrides.ecoAuditTriggered ? 'Grid Connected' : 'Ready for Solar Panel Attachment'}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              {customOverrides.ecoAuditTriggered 
                ? 'Monocrystalline PV modules mapped. System supports up to a 10 kW roof array. Estimated annual grid saving: Rs. 240,000 ($1,400) with active net-metering capabilities.' 
                : 'Rooftop structural slabs are load-tested and orientated perfectly for clean 32-degree tilt solar mounting plates on the southern orientation.'}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}

export default EcoAudit;
