import React, { useState, useRef, useEffect } from 'react';

function ChatbotModal({ isOpen, onClose, messages, setMessages, onRefine }) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (text) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage = { id: Date.now(), sender: 'user', text };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Process message and generate bot response
    setTimeout(() => {
      let botResponse = '';
      const query = text.toLowerCase();

      if (query.includes('pool') || query.includes('swimming')) {
        botResponse = "✅ Swimming pool added to design! Updated blueprint with luxury pool.";
        onRefine('swimmingPoolAdded', true);
      } else if (query.includes('drawing') && (query.includes('expand') || query.includes('large') || query.includes('bigger'))) {
        botResponse = "✅ Drawing room expanded by 20%! Better space for entertainment.";
        onRefine('drawingRoomSizeMultiplier', 1.2);
      } else if (query.includes('bedroom') && (query.includes('large') || query.includes('expand') || query.includes('bigger'))) {
        botResponse = "✅ Bedrooms enlarged! Master suite now has more space.";
        onRefine('bedroomSizeMultiplier', 1.15);
      } else if (query.includes('lounge') && (query.includes('expand') || query.includes('large') || query.includes('bigger'))) {
        botResponse = "✅ TV Lounge expanded by 20%! Better space for relaxation.";
        onRefine('loungeSizeMultiplier', 1.2);
      } else if (query.includes('solar') || query.includes('eco') || query.includes('energy')) {
        botResponse = "✅ Solar panels integrated! Eco-friendly architecture enabled.";
        onRefine('ecoAuditTriggered', true);
      } else if (query.includes('suggestion') || query.includes('advise') || query.includes('recommend')) {
        botResponse = "💡 Here are my suggestions for your design:\n✓ Increase cross-ventilation with opposite windows\n✓ Add more natural lighting through strategic window placement\n✓ Optimize space layout with better traffic flow\n✓ Enhance sustainability with eco-friendly materials\n✓ Consider a central courtyard for better air quality";
      } else if (query.includes('regenerate') || query.includes('redesign') || query.includes('rebuild')) {
        botResponse = "🔄 Regenerating blueprint with latest configurations...";
        onRefine('genericAudit', true);
      } else {
        botResponse = "✅ Architecture updated with your specifications! Blueprint redrawn.";
        onRefine('genericAudit', true);
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: botResponse,
        isHTMLContent: false
      }]);
    }, 800);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        width: '90%',
        maxWidth: '600px',
        height: '80vh',
        maxHeight: '700px',
        background: 'var(--bg-secondary)',
        borderRadius: '16px',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--glass-shadow)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.03)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '1.5rem' }}>🤖</div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>Archie AI Assistant</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Architecture Design Assistant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-light)',
              color: 'var(--text-primary)',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              fontSize: '1.2rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'var(--accent-rose)';
              e.target.style.borderColor = 'var(--accent-rose)';
              e.target.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.borderColor = 'var(--border-light)';
              e.target.style.color = 'var(--text-primary)';
            }}
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {messages.map((msg) => (
            <div key={msg.id} style={{
              display: 'flex',
              justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: '8px'
            }}>
              <div style={{
                maxWidth: '80%',
                padding: '12px 16px',
                borderRadius: '12px',
                background: msg.sender === 'user' 
                  ? 'rgba(255, 255, 255, 0.1)' 
                  : 'rgba(100, 150, 200, 0.15)',
                border: '1px solid var(--border-light)',
                fontSize: '0.9rem',
                lineHeight: '1.4',
                color: 'var(--text-primary)',
                wordWrap: 'break-word'
              }}>
                {msg.isHTMLContent ? (
                  <div dangerouslySetInnerHTML={{ __html: msg.text }} />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border-light)',
          background: 'rgba(255, 255, 255, 0.02)',
          maxHeight: '120px',
          overflowY: 'auto'
        }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 8px 0', textTransform: 'uppercase' }}>Quick Actions:</p>
          <div style={{
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap'
          }}>
            {[
              '🏊 Add pool',
              '🛋️ Expand drawing room',
              '🛏️ Larger bedrooms',
              '☀️ Solar energy',
              '💡 Suggestions',
              '🔄 Regenerate'
            ].map((action) => (
              <button
                key={action}
                onClick={() => {
                  const text = action.split(' ').slice(1).join(' ');
                  const userMessage = { id: Date.now(), sender: 'user', text };
                  setMessages(prev => [...prev, userMessage]);
                  
                  // Simulate bot response
                  setTimeout(() => {
                    let botResponse = '';
                    if (action.includes('pool')) {
                      botResponse = "✅ Swimming pool added to design! Updated blueprint with luxury pool.";
                      onRefine('swimmingPoolAdded', true);
                    } else if (action.includes('drawing')) {
                      botResponse = "✅ Drawing room expanded by 20%! Better space for entertainment.";
                      onRefine('drawingRoomSizeMultiplier', 1.2);
                    } else if (action.includes('Larger')) {
                      botResponse = "✅ Bedrooms enlarged! Master suite now has more space.";
                      onRefine('bedroomSizeMultiplier', 1.15);
                    } else if (action.includes('Solar')) {
                      botResponse = "✅ Solar panels integrated! Eco-friendly architecture enabled.";
                      onRefine('ecoAuditTriggered', true);
                    } else if (action.includes('Suggestions')) {
                      botResponse = "💡 Here are my suggestions for your design:\n- Increase ventilation\n- Add more natural light\n- Optimize space layout\n- Enhance sustainability";
                    } else {
                      botResponse = "🔄 Regenerating blueprint with latest configurations...";
                    }
                    
                    setMessages(prev => [...prev, {
                      id: Date.now() + 1,
                      sender: 'bot',
                      text: botResponse
                    }]);
                  }, 800);
                }}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '20px',
                  color: 'var(--text-primary)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.12)';
                  e.target.style.borderColor = 'var(--accent-cyan)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.target.style.borderColor = 'var(--border-light)';
                }}
              >
                {action}
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border-light)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          gap: '8px'
        }}>
          <input
            type="text"
            placeholder="Ask Archie for modifications..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSendMessage(inputValue);
              }
            }}
            style={{
              flex: 1,
              padding: '10px 12px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-light)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              fontFamily: 'inherit'
            }}
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            style={{
              padding: '10px 16px',
              background: 'var(--accent-cyan)',
              color: '#000000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'all 0.2s ease',
              fontSize: '1rem'
            }}
            onMouseEnter={(e) => {
              e.target.style.opacity = '0.8';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '1';
              e.target.style.transform = 'scale(1)';
            }}
          >
            📤
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatbotModal;
