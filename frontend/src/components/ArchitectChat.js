import React, { useState, useRef, useEffect } from 'react';

function ArchitectChat({ messages, setMessages, onRefine }) {
  const [input, setInput] = useState('');
  const [suggestionMode, setSuggestionMode] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    // Add user message
    const newMessages = [...messages, { id: Date.now(), sender: 'user', text }];
    setMessages(newMessages);
    if (!textToSend) setInput('');

    // Simulate AI response
    setTimeout(() => {
      let botResponse = '';
      let shouldImplement = !suggestionMode;
      const query = text.toLowerCase();

      if (query.includes('suggestion') || query.includes('advise') || query.includes('recommend') || query.includes('what would') || query.includes('how can i') || query.includes('any ideas')) {
        shouldImplement = false;
        setSuggestionMode(true);
        botResponse = "💡 <strong>SUGGESTION MODE</strong><br/>Based on architectural best practices, here are my recommendations:<br/><br/>🏢 <strong>Layout Optimization:</strong> Consider increasing the drawing room by 15-20% to improve natural lighting and create a more open feel.<br/><br/>🪟 <strong>Ventilation:</strong> Position windows on opposite walls for cross-ventilation, which can reduce cooling costs by 25-30%.<br/><br/>🌳 <strong>Outdoor Space:</strong> A central courtyard or garden can add aesthetic appeal and improve air quality naturally.<br/><br/>⚡ <strong>Energy Efficiency:</strong> Solar panels on the south-facing roof could generate 60-70% of your electricity needs.<br/><br/>📏 <strong>Space Planning:</strong> Allocate 40% for living areas, 35% for bedrooms, and 25% for utility/corridors for optimal functionality.<br/><br/>Would you like me to implement any of these suggestions?";
      } else if (query.includes('pool') || query.includes('swimming')) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>Excellent refinement! I've updated the blueprints to replace the grass garden with a luxury wooden-deck swimming pool (15' x 24'). I added reinforced sub-ground waterproofing. You can see this rendered on the canvas now!";
          onRefine('swimmingPoolAdded', true);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> A swimming pool (15' x 24') with wooden decking would be perfect for this space. You'd need:<br/>• Reinforced sub-ground waterproofing<br/>• Adequate drainage system<br/>• Estimated cost: 15-20% of total project budget<br/>• Installation time: 3-4 months<br/><br/>This would add luxury and recreational value to your property. Would you like me to implement this?";
        }
      } else if (query.includes('drawing') && (query.includes('large') || query.includes('expand') || query.includes('big'))) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>Understood. I have expanded the Drawing & Guest room dimensions by 20% to allow for a broader seating layout. The lobby partitions have been dynamically shifted to maintain load-bearing columns. Blueprint updated!";
          onRefine('drawingRoomSizeMultiplier', 1.25);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> Expanding the Drawing room by 20% would provide:<br/>• Better furniture arrangement flexibility<br/>• Improved natural lighting opportunities<br/>• Enhanced social gatherings space<br/>• Additional ~240 Sq. Ft. built-up area<br/>• Estimated extra cost: 5-7%<br/><br/>This is ideal if entertainment is important to you. Ready to implement?";
        }
      } else if (query.includes('bedroom') && (query.includes('large') || query.includes('expand') || query.includes('big'))) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>No problem. I have increased the Master suite dimension matrix by 15% and adjusted the window placements to improve cross-ventilation flow. Updated the layout!";
          onRefine('bedroomSizeMultiplier', 1.15);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> A 15% bedroom expansion would include:<br/>• Master suite with walk-in wardrobe space<br/>• Better ventilation with dual windows<br/>• Room for a sitting area or study corner<br/>• Added ~180 Sq. Ft. of space<br/>• Budget increase: 3-5%<br/><br/>Perfect for modern lifestyle. Should I proceed?";
        }
      } else if (query.includes('lounge') && (query.includes('large') || query.includes('expand') || query.includes('big'))) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>TV Lounge enlarged. I've adjusted the open American kitchen border to optimize structural pathways and expand lounging space.";
          onRefine('loungeSizeMultiplier', 1.2);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> Expanding the TV Lounge by 20% offers:<br/>• Comfortable home theatre seating arrangement<br/>• Open kitchen integration for entertaining<br/>• Better traffic flow<br/>• ~200 Sq. Ft. additional space<br/>• Cost increase: 4-6%<br/><br/>Great for modern family living. Shall I implement?";
        }
      } else if (query.includes('solar') || query.includes('eco')) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>Eco-Audit initiated. I have integrated monocrystalline solar panel mapping on the roof. Solar exposure efficiency rating increased to 94% on the southern facade.";
          onRefine('ecoAuditTriggered', true);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> Solar integration would provide:<br/>• Monocrystalline panels on south-facing roof<br/>• 94% solar exposure efficiency<br/>• Estimated 8-10 KW capacity<br/>• Annual savings: 60-70% of electricity costs<br/>• ROI period: 6-8 years<br/>• Government subsidies may apply<br/><br/>Excellent for sustainability & savings. Ready to proceed?";
        }
      } else if (query.includes('double') || query.includes('storey') || query.includes('floor')) {
        if (shouldImplement) {
          botResponse = "✅ <strong>IMPLEMENTATION COMPLETE</strong><br/>Storeys count modified. The staircase structure has been calculated to load-bearing standards, and the upper floor plan is now accessible in the floor selector tabs.";
          onRefine('storeysUpdated', true);
        } else {
          botResponse = "💡 <strong>SUGGESTION:</strong> Adding an extra storey would:<br/>• Double your built-up area<br/>• Require reinforced structural design<br/>• Staircase in load-bearing position<br/>• ~40% cost increase<br/>• Better space optimization<br/>• Increased property value<br/><br/>Great for maximizing land utility. Implement?";
        }
      } else {
        if (shouldImplement) {
          botResponse = "I've reviewed your request. Based on construction standards, I've optimized the structural layout grids, aligned the plumbing columns, and verified code compliance. Your blueprint canvas has been updated.";
          onRefine('genericAudit', true);
        } else {
          botResponse = "💡 <strong>SUGGESTION MODE:</strong> I've analyzed your design against construction standards. Here's my professional assessment:<br/><br/>✓ Structural integrity is optimal with current load distribution<br/>✓ Plumbing layout is code-compliant and efficient<br/>✓ Natural lighting can be enhanced with strategic window placement<br/>✓ Ventilation meets minimum standards (can be improved)<br/>✓ Emergency exits are properly positioned<br/><br/>Would you like specific recommendations in any of these areas?";
        }
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: botResponse,
        isHTMLContent: true
      }]);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const quickChips = [
    "🏊 Add swimming pool",
    "🛋️ Make drawing room larger",
    "🛏️ Expand bedrooms",
    "☀️ Optimize for solar energy",
    "💡 What suggestions do you have?",
    "🤔 Any recommendations?"
  ];

  return (
    <div className="glass-card chat-container">
      <div className="chat-header">
        <div className="bot-avatar">🤖</div>
        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>Archie - AI Architecture Assistant</h4>
          <p style={{ fontSize: '0.7rem', color: suggestionMode ? 'var(--accent-emerald)' : 'var(--accent-cyan)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
            {suggestionMode ? '💡 Suggestion Mode Active' : 'Online • Assistant'} {suggestionMode && '(No Implementation)'}
          </p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
            {msg.isHTMLContent ? (
              <div dangerouslySetInnerHTML={{ __html: msg.text }} />
            ) : (
              msg.text
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
            {suggestionMode ? '💡 Suggestions Only' : '⚙️ Direct Implementation'}
          </p>
          <button
            onClick={() => setSuggestionMode(!suggestionMode)}
            style={{
              background: suggestionMode ? 'rgba(100, 255, 200, 0.2)' : 'rgba(100, 150, 200, 0.2)',
              border: `1px solid ${suggestionMode ? 'var(--accent-emerald)' : 'var(--accent-blue)'}`,
              color: suggestionMode ? 'var(--accent-emerald)' : 'var(--accent-blue)',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '0.7rem',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.3s ease'
            }}
          >
            {suggestionMode ? '🔒 Switch to Implementation' : '🔓 Switch to Suggestions'}
          </button>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Quick Actions:</p>
        <div className="refinement-chips">
          {quickChips.map((chip, idx) => (
            <span 
              key={idx} 
              className="refinement-chip"
              onClick={() => handleSend(chip.substring(3))}
              style={{
                opacity: (idx >= 4 && !suggestionMode) ? 0.5 : 1,
                cursor: (idx >= 4 && !suggestionMode) ? 'default' : 'pointer'
              }}
              title={(idx >= 4 && !suggestionMode) ? 'Enable Suggestion Mode to use this' : ''}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          placeholder="Ask Archie to modify layout..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button className="chat-send-btn" onClick={() => handleSend()}>
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ArchitectChat;
