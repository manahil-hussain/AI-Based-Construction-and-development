import React, { useState } from 'react';
import '../styles/DownloadMenu.css';

function DownloadMenu({ isOpen, onClose, onDownload, isLoading }) {
  const [selectedFormat, setSelectedFormat] = useState('pdf');

  const handleDownload = () => {
    onDownload(selectedFormat);
    setSelectedFormat('pdf');
  };

  if (!isOpen) return null;

  return (
    <div className="download-menu-overlay" onClick={onClose}>
      <div className="download-menu-content" onClick={(e) => e.stopPropagation()}>
        <div className="download-menu-header">
          <h3>📥 Download Blueprint</h3>
          <button className="download-menu-close" onClick={onClose}>✕</button>
        </div>

        <div className="download-menu-body">
          <p className="download-instruction">Select your preferred format:</p>

          <div className="format-options">
            <label className={`format-option ${selectedFormat === 'pdf' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="pdf"
                checked={selectedFormat === 'pdf'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                disabled={isLoading}
              />
              <div className="format-info">
                <span className="format-name">📄 PDF</span>
                <span className="format-desc">Professional format, best for printing</span>
              </div>
            </label>

            <label className={`format-option ${selectedFormat === 'png' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="png"
                checked={selectedFormat === 'png'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                disabled={isLoading}
              />
              <div className="format-info">
                <span className="format-name">🖼️ PNG</span>
                <span className="format-desc">Lossless format, high quality</span>
              </div>
            </label>

            <label className={`format-option ${selectedFormat === 'jpg' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="jpg"
                checked={selectedFormat === 'jpg'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                disabled={isLoading}
              />
              <div className="format-info">
                <span className="format-name">🎨 JPG</span>
                <span className="format-desc">Compressed format, smaller file size</span>
              </div>
            </label>

            <label className={`format-option ${selectedFormat === 'svg' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="format"
                value="svg"
                checked={selectedFormat === 'svg'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                disabled={isLoading}
              />
              <div className="format-info">
                <span className="format-name">✏️ SVG</span>
                <span className="format-desc">Vector format, fully scalable</span>
              </div>
            </label>
          </div>
        </div>

        <div className="download-menu-footer">
          <button 
            className="download-cancel-btn"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button 
            className="download-confirm-btn"
            onClick={handleDownload}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Downloading...' : '📥 Download'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DownloadMenu;
