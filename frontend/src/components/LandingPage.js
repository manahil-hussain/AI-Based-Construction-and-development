 import React, { useState } from 'react';

function LandingPage({ onLaunch, hideNavbar }) {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "👋 Hi! I'm Archie. Ask me anything about our architectural designs!"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: 'Residential Villa',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const galleryImages = [
    {
      src: '/modern_villa.png',
      title: 'Cyber-Cubic Modern Villa',
      tag: 'CUBIC DESIGN'
    },
    {
      src: '/brutalist_villa.png',
      title: 'Monolithic Brutalist Lodge',
      tag: 'RAW CONCRETE'
    },
    {
      src: '/futuristic_glass.png',
      title: 'Steel & Glass Pavilion',
      tag: 'MINIMALIST STEEL'
    },
    {
      src: '/minimalist_zen.png',
      title: 'Japanese Zen Courtyard',
      tag: 'ORGANIC WATER'
    }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    setSubmitError('');
    try {
      let response;
      try {
        response = await fetch('/api/admin/contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
      } catch (networkError) {
        throw new Error('Cannot reach backend. Make sure Express is running on port 5000 and refresh the frontend.');
      }
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || `Contact submission failed (${response.status})`);
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        projectType: 'Residential Villa',
        message: ''
      });
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  return (
    <div className="landing-page-container">
      {/* 1. Header Navigation */}
      {!hideNavbar && (
        <header className="landing-navbar">
          <div className="landing-logo">
            <div className="landing-logo-icon">
              <img src="/logo.PNG" alt="Archie Logo" className="landing-logo-img" />
            </div>
            <div>
              <span className="landing-logo-title">ARCHIE</span>
              <span className="landing-logo-subtitle">GEN-AI ARCHITECTURE</span>
            </div>
          </div>
          <nav className="landing-nav-links">
            <a href="#hero">Home</a>
            <a href="#gallery">Concept Gallery</a>
            <a href="#features">Features</a>
            <a href="#contact">Contact Consultation</a>
          </nav>
          <button className="landing-cta-btn" onClick={onLaunch}>
            Launch Studio ⚡
          </button>
        </header>
      )}

      {/* 2. Hero Section */}
      <section id="hero" className="landing-hero">
        <div className="hero-content">
          <span className="hero-pretitle">GEN-AI ARCHITECTURAL BLUEPRINTS & RENDERS</span>
          <h1 className="hero-title">
            Generative Architecture <br />
            <span className="text-stroke">Reimagined.</span>
          </h1>
          <p className="hero-description">
            Design compliant, high-end architectural plans, audit sustainability footprints, and generate breathtaking 3D external models using localized state-of-the-art generative engineering logic. 
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={onLaunch}>
              Enter Archie Studio 📐
            </button>
            <a href="#gallery" className="btn-secondary">
              Explore Renders 📷
            </a>
          </div>
        </div>

        {/* Hero Visual Showcase */}
        <div className="hero-showcase">
          <div className="showcase-card">
            <img src="/brutalist_villa.png" alt="Brutalist Villa Render" />
            <div className="showcase-caption">
              <h4>The Brutalist Monolith</h4>
              <p>Generative concrete design preview</p>
            </div>
          </div>
          <div className="showcase-card accent-card">
            <img src="/futuristic_glass.png" alt="Futuristic Glass Render" />
            <div className="showcase-caption">
              <h4>Modern Glass Pavilion</h4>
              <p>Generative ambient twilight concept</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section id="features" className="landing-features">
        <div className="section-header">
          <span className="section-tag">ENGINEERING SUITE</span>
          <h2>Automated Design Ecosystem</h2>
          <div className="divider"></div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-num">01</div>
            <h3>Custom Blueprint Drawing</h3>
            <p>Draft custom architectural designs directly on the smart canvas or adjust parametric values with precise layout synthesis.</p>
          </div>
          <div className="feature-card">
            <div className="feature-num">02</div>
            <h3>3D AI Concept Renders</h3>
            <p>Synthesize gorgeous, ultra-realistic renders matched to exact built area requirements in multiple environmental settings.</p>
          </div>
          <div className="feature-card">
            <div className="feature-num">03</div>
            <h3>Smart Quantity Costing</h3>
            <p>Live estimation of raw bricks, concrete sacks, steel, sand, and labor structures mapped directly to localized civil calculations.</p>
          </div>
          <div className="feature-card">
            <div className="feature-num">04</div>
            <h3>Eco Sustainable Audits</h3>
            <p>Ensure regulatory compliance, thermal efficiency offsets, greywater recycling networks, and solar power integration checks.</p>
          </div>
        </div>
      </section>

      {/* 4. Interactive Gallery Section */}
      <section id="gallery" className="landing-gallery">
        <div className="section-header">
          <span className="section-tag">3D CONCEPTS</span>
          <h2>AI-Generated Showcases</h2>
          <div className="divider"></div>
        </div>

        <div className="gallery-grid">
          {galleryImages.map((image, index) => (
            <div key={index} className="gallery-card">
              <div className="gallery-img-wrapper">
                <img src={image.src} alt={image.title} />
              </div>
              <div className="gallery-info">
                <span className="gallery-tag">{image.tag}</span>
                <h3>{image.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Contact Section */}
      <section id="contact" className="landing-contact">
        <div className="contact-wrapper">
          <div className="contact-info-panel">
            <span className="section-tag">GET IN TOUCH</span>
            <h2>Contact Us for Further Details</h2>
            <p>
              Looking for bespoke architectural planning, direct regulatory clearance consultations, or commercial-scale generative engineering solutions? Request details below.
            </p>
            <div className="contact-details">
              <div className="contact-item">
                <span className="contact-icon">📧</span>
                <div>
                  <h4>Electronic Mail</h4>
                  <p>consult@archie.ai</p>
                </div>
              </div>
              <div className="contact-item">
                <span className="contact-icon">📞</span>
                <div>
                  <h4>Phone Consultation</h4>
                  <p>+1 (800) ARCH-AI-01</p>
                </div>
              </div>
              <div className="contact-item">
                <span className="contact-icon">📍</span>
                <div>
                  <h4>Headquarters</h4>
                  <p>Suite 404, Generative Plaza, NY</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-panel">
            {isSubmitted ? (
              <div className="success-overlay-container">
                <div className="success-checkmark">✓</div>
                <h3>Consultation Request Submitted</h3>
                <p>
                  Thank you, <strong>{formData.name}</strong>. Our lead AI Architect Specialist and engineering team will review your project details and reach out within 24 hours.
                </p>
                <button className="btn-primary" onClick={() => setIsSubmitted(false)}>
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="premium-contact-form">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@domain.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="projectType">Project Typology</label>
                  <select
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleInputChange}
                  >
                    <option>Residential Villa</option>
                    <option>Scandinavian Cottage</option>
                    <option>Commercial Plaza</option>
                    <option>Eco-Sustainable Farmhouse</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="message">Project Description & Plot Requirements</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Describe your site width, length, and special architectural requirements..."
                    rows="4"
                  ></textarea>
                </div>

                <button type="submit" className="form-submit-btn">
                  Submit Design Inquiry ⚡
                </button>
                {submitError && (
                  <p style={{ color: '#ff6b63', marginTop: '10px' }}>{submitError}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} ARCHIE. All rights reserved. Designed for elite structural visualization.</p>
      </footer>

      {/* Floating Chatbot Icon */}
      <div 
        onClick={() => setIsChatbotOpen(true)}
        style={{
          position: 'fixed',
          left: '24px',
          bottom: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(100, 150, 200, 0.9), rgba(200, 150, 255, 0.9))',
          border: '2px solid var(--accent-cyan)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          cursor: 'pointer',
          zIndex: 999,
          boxShadow: '0 8px 24px rgba(100, 150, 200, 0.4)',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.boxShadow = '0 12px 32px rgba(100, 150, 200, 0.6)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(100, 150, 200, 0.4)';
        }}
        title="Chat with Archie"
      >
        🤖
      </div>

      {/* Chatbot Modal for Landing Page */}
      {isChatbotOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-start',
          zIndex: 1000,
          backdropFilter: 'blur(4px)',
          padding: '24px'
        }}>
          <div style={{
            width: '380px',
            height: '600px',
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
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.03)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ fontSize: '1.2rem' }}>🤖</div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 'bold' }}>Archie</h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>AI Assistant</p>
                </div>
              </div>
              <button
                onClick={() => setIsChatbotOpen(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-primary)',
                  borderRadius: '6px',
                  width: '28px',
                  height: '28px',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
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
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              {messages.map((msg) => (
                <div key={msg.id} style={{
                  display: 'flex',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: '6px'
                }}>
                  <div style={{
                    maxWidth: '75%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: msg.sender === 'user' 
                      ? 'rgba(255, 255, 255, 0.1)' 
                      : 'rgba(100, 150, 200, 0.15)',
                    border: '1px solid var(--border-light)',
                    fontSize: '0.85rem',
                    lineHeight: '1.4',
                    color: 'var(--text-primary)',
                    wordWrap: 'break-word'
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div style={{
              padding: '12px',
              borderTop: '1px solid var(--border-light)',
              background: 'rgba(255, 255, 255, 0.02)',
              display: 'flex',
              gap: '6px'
            }}>
              <input
                type="text"
                placeholder="Ask Archie..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && inputValue.trim()) {
                    setMessages(prev => [...prev, 
                      { id: Date.now(), sender: 'user', text: inputValue },
                      { id: Date.now() + 1, sender: 'bot', text: '✅ Thanks for your message! I\'ll help you with your architectural design.' }
                    ]);
                    setInputValue('');
                  }
                }}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '6px',
                  color: 'var(--text-primary)',
                  fontSize: '0.8rem',
                  fontFamily: 'inherit'
                }}
              />
              <button
                onClick={() => {
                  if (inputValue.trim()) {
                    setMessages(prev => [...prev, 
                      { id: Date.now(), sender: 'user', text: inputValue },
                      { id: Date.now() + 1, sender: 'bot', text: '✅ Thanks for your message! I\'ll help you with your architectural design.' }
                    ]);
                    setInputValue('');
                  }
                }}
                style={{
                  padding: '8px 12px',
                  background: 'var(--accent-cyan)',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = '0.8';
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = '1';
                }}
              >
                📤
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;
