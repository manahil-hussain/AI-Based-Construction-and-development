import React, { useState, useEffect } from 'react';
import AutoCADParser from '../utils/autocadParser';
import AutoCADViewer from './AutoCADViewer';
import ArchitecturalDesigner from '../utils/ArchitecturalDesigner';
import ArchitecturalVisualization from './ArchitecturalVisualization';

function AutoCADFilesModal({ isOpen, onClose, onLoadArchitecture = null }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsing, setParsing] = useState(false);
  const [viewingBlueprint, setViewingBlueprint] = useState(null);
  const [generatingDesign, setGeneratingDesign] = useState(false);
  const [architecturalDesign, setArchitecturalDesign] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchAutoCADFiles();
    }
  }, [isOpen]);

  const fetchAutoCADFiles = async () => {
    setLoading(true);
    setError('');
    try {
      const autocadFiles = [
        'architectural_-_annotation_scaling_and_multileaders.dwg',
        'civil_example-imperial (1).dwg',
        'civil_example-imperial.dwg',
        'mechanical_example-imperial.dwg'
      ];

      const fileList = autocadFiles.map(filename => ({
        id: filename,
        name: filename,
        path: `/autocad/${filename}`,
        type: filename.split('.').pop().toUpperCase()
      }));

      setFiles(fileList);
    } catch (err) {
      setError('Error loading AutoCAD files.');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFile = (filePath, fileName) => {
    window.open(filePath, '_blank');
  };

  const handleDownloadFile = (filePath, fileName) => {
    const link = document.createElement('a');
    link.href = filePath;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLoadArchitecture = async (filePath, fileName) => {
    setParsing(true);
    try {
      const response = await fetch(filePath);
      const blob = await response.blob();
      const parser = new AutoCADParser();
      const blueprintData = await parser.parseFile(blob, fileName);
      
      // Show preview
      setViewingBlueprint(blueprintData);
      
      // Also call parent callback if provided
      if (onLoadArchitecture) {
        onLoadArchitecture(blueprintData);
      }
    } catch (err) {
      console.error('Error loading AutoCAD file:', err);
      setError(`❌ Parse Error: ${err.message}`);
    } finally {
      setParsing(false);
    }
  };

  const handleGenerateArchitecturalDesign = async (filePath, fileName) => {
    setGeneratingDesign(true);
    setError('');
    try {
      // Parse AutoCAD file
      const response = await fetch(filePath);
      const blob = await response.blob();
      const parser = new AutoCADParser();
      const plotOutline = await parser.parseFile(blob, fileName);
      
      // Generate complete architectural design
      const designer = new ArchitecturalDesigner();
      const completeDesign = await designer.generateArchitecturalDesign(plotOutline);
      
      // Show architectural visualization
      setArchitecturalDesign(completeDesign);
      
    } catch (err) {
      console.error('Error generating architectural design:', err);
      setError(`❌ Design Generation Error: ${err.message}`);
    } finally {
      setGeneratingDesign(false);
    }
  };

  if (!isOpen) return null;

  // Show architectural design visualization if available
  if (architecturalDesign) {
    return (
      <ArchitecturalVisualization
        design={architecturalDesign}
        onClose={() => {
          setArchitecturalDesign(null);
          onClose();
        }}
      />
    );
  }

  // Show blueprint viewer if available
  if (viewingBlueprint) {
    return (
      <AutoCADViewer 
        blueprint={viewingBlueprint}
        onClose={() => {
          setViewingBlueprint(null);
          onClose();
        }}
      />
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'var(--bg-primary)',
        borderRadius: '12px',
        border: '1px solid var(--border-light)',
        padding: '28px',
        maxWidth: '760px',
        width: '100%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.3rem' }}>
            📐 AutoCAD Blueprints
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '0'
            }}
          >
            ✕
          </button>
        </div>

        <p style={{ 
          color: 'var(--text-secondary)', 
          fontSize: '0.9rem', 
          marginBottom: '20px',
          lineHeight: '1.6'
        }}>
          Load and view professional AutoCAD blueprints. Supported formats: .dwg, .dxf
        </p>

        {loading && (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⏳</div>
            <p>Loading AutoCAD files...</p>
          </div>
        )}

        {error && !loading && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '2px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '20px',
            color: '#ef4444',
            fontSize: '0.9rem'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>⚠️ Error</div>
            {error}
          </div>
        )}

        {!loading && files.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>
              Found {files.length} blueprint file(s)
            </div>
            {files.map(file => (
              <div
                key={file.id}
                style={{
                  background: 'rgba(0, 200, 200, 0.05)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) 108px',
                  columnGap: '16px',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '24px minmax(0, 1fr)', alignItems: 'center', columnGap: '12px', minWidth: 0 }}>
                  <span style={{ fontSize: '1.3rem', lineHeight: 1, textAlign: 'center' }}>📄</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem',
                      fontWeight: '500',
                      overflowWrap: 'anywhere',
                      lineHeight: '1.35'
                    }}>
                      {file.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Type: {file.type}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => handleOpenFile(file.path, file.name)}
                    style={{
                      background: 'var(--accent-cyan)',
                      color: '#000000',
                      border: 'none',
                      borderRadius: '6px',
                      width: '108px',
                      padding: '8px 12px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.85rem'
                    }}
                  >
                    🔗 Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && files.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📁</div>
            <p>No AutoCAD files found</p>
            <p style={{ fontSize: '0.85rem', marginTop: '8px' }}>Add .dwg or .dxf files to public/autocad/</p>
            <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.8rem' }}>
              <strong>Sample Location:</strong><br />
              public/autocad/*.dwg<br />
              public/autocad/*.dxf
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          <button
            onClick={() => {
              setError('');
              fetchAutoCADFiles();
            }}
            style={{
              flex: 1,
              background: 'transparent',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-light)',
              borderRadius: '8px',
              padding: '12px 16px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.9rem'
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              background: 'transparent',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-light)',
              borderRadius: '8px',
              padding: '12px 16px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.9rem'
            }}
          >
            Close
          </button>
        </div>

        <div style={{
          background: 'rgba(0, 200, 200, 0.05)',
          border: '1px solid var(--border-light)',
          borderRadius: '8px',
          padding: '14px',
          marginTop: '20px',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ fontWeight: '600', marginBottom: '8px', color: 'var(--text-primary)' }}>
            💡 How to use:
          </div>
          <div>🔗 <strong>Open</strong> - View AutoCAD file in browser</div>
          <div style={{ marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <strong>📁 Upload More Files:</strong> Place .dwg or .dxf files in <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '3px' }}>public/autocad/</code>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AutoCADFilesModal;
