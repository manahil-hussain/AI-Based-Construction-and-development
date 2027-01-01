// Blueprint download utility
// Dynamic import for jsPDF to avoid bundle size issues
const getJsPDF = async () => {
  const { jsPDF } = await import('jspdf');
  return jsPDF;
};

export const downloadBlueprint = async (svgElement, format = 'pdf', config = {}) => {
  const { filename = 'blueprint' } = config;

  try {
    if (format === 'svg') {
      downloadSVG(svgElement, filename);
    } else if (format === 'png') {
      await downloadPNG(svgElement, filename);
    } else if (format === 'jpg') {
      await downloadJPG(svgElement, filename);
    } else if (format === 'pdf') {
      await downloadPDF(svgElement, filename);
    }
  } catch (error) {
    console.error('Error downloading blueprint:', error);
    alert(`Download failed: ${error.message}`);
    throw error;
  }
};

const downloadSVG = (svgElement, filename) => {
  try {
    // Clone SVG and ensure it has proper attributes for export
    const clonedSvg = svgElement.cloneNode(true);
    
    // Apply inline styles for all elements since CSS variables won't work in exported files
    applyComputedStylesToSVG(clonedSvg);
    
    // Get SVG viewBox or dimensions
    const bbox = svgElement.getBBox?.() || svgElement.getBoundingClientRect();
    const width = bbox.width || 1200;
    const height = bbox.height || 800;
    
    clonedSvg.setAttribute('width', width);
    clonedSvg.setAttribute('height', height);
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const svg = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svg);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.svg`;
    link.click();
    
    setTimeout(() => URL.revokeObjectURL(url), 100);
  } catch (error) {
    console.error('SVG download error:', error);
    throw new Error('Failed to download SVG file');
  }
};

// Helper function to convert CSS variables and computed styles to inline styles
const applyComputedStylesToSVG = (element) => {
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_ELEMENT,
    null,
    false
  );
  
  const stylesToCopy = ['fill', 'stroke', 'color', 'font-size', 'font-family', 'text-anchor', 'font-weight', 'opacity', 'stroke-width', 'stroke-dasharray'];
  
  let node = walker.nextNode();
  while (node) {
    const computedStyle = window.getComputedStyle(node);
    
    // Copy important computed styles
    for (let i = 0; i < stylesToCopy.length; i++) {
      const styleProp = stylesToCopy[i];
      const computedValue = computedStyle.getPropertyValue(styleProp);
      if (computedValue && computedValue !== 'auto') {
        // Convert CSS variable values to actual colors
        let value = computedValue;
        if (value.includes('var(')) {
          value = computedStyle[styleProp] || computedValue;
        }
        node.setAttribute(styleProp, value);
      }
    }
    
    // Handle special attributes
    if (node.classList && node.classList.length > 0) {
      node.removeAttribute('class');
    }
    
    node = walker.nextNode();
  }
};

const downloadPNG = async (svgElement, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const bbox = svgElement.getBBox?.() || svgElement.getBoundingClientRect();
      const width = Math.max(bbox.width || 1200, 800);
      const height = Math.max(bbox.height || 800, 600);
      
      const canvas = document.createElement('canvas');
      canvas.width = width * 2; // Double resolution for better quality
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Create SVG image with proper styling
      const clonedSvg = svgElement.cloneNode(true);
      applyComputedStylesToSVG(clonedSvg);
      
      clonedSvg.setAttribute('width', width);
      clonedSvg.setAttribute('height', height);
      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const img = new Image();
      const svg = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svg);
      
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to create PNG blob'));
            return;
          }
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${filename}.png`;
          link.click();
          
          setTimeout(() => {
            URL.revokeObjectURL(link.href);
            URL.revokeObjectURL(url);
            resolve();
          }, 100);
        }, 'image/png');
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG image for PNG export'));
      };
      
      img.src = url;
    } catch (error) {
      reject(error);
    }
  });
};

const downloadJPG = async (svgElement, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const bbox = svgElement.getBBox?.() || svgElement.getBoundingClientRect();
      const width = Math.max(bbox.width || 1200, 800);
      const height = Math.max(bbox.height || 800, 600);
      
      const canvas = document.createElement('canvas');
      canvas.width = width * 2; // Double resolution
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      
      // White background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Create SVG image with proper styling
      const clonedSvg = svgElement.cloneNode(true);
      applyComputedStylesToSVG(clonedSvg);
      
      clonedSvg.setAttribute('width', width);
      clonedSvg.setAttribute('height', height);
      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const img = new Image();
      const svg = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svg);
      
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to create JPG blob'));
            return;
          }
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${filename}.jpg`;
          link.click();
          
          setTimeout(() => {
            URL.revokeObjectURL(link.href);
            URL.revokeObjectURL(url);
            resolve();
          }, 100);
        }, 'image/jpeg', 0.92);
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG image for JPG export'));
      };
      
      img.src = url;
    } catch (error) {
      reject(error);
    }
  });
};

const downloadPDF = async (svgElement, filename) => {
  return new Promise(async (resolve, reject) => {
    try {
      const bbox = svgElement.getBBox?.() || svgElement.getBoundingClientRect();
      const width = Math.max(bbox.width || 1200, 800);
      const height = Math.max(bbox.height || 800, 600);
      
      // First convert SVG to canvas/image
      const canvas = document.createElement('canvas');
      canvas.width = width * 2;
      canvas.height = height * 2;
      const ctx = canvas.getContext('2d');
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const clonedSvg = svgElement.cloneNode(true);
      applyComputedStylesToSVG(clonedSvg);
      
      clonedSvg.setAttribute('width', width);
      clonedSvg.setAttribute('height', height);
      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const img = new Image();
      const svg = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svg);
      
      img.onload = async () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = canvas.toDataURL('image/png');
        
        try {
          const jsPDFModule = await getJsPDF();
          const jsPDFClass = jsPDFModule.default || jsPDFModule.jsPDF;
          
          // Calculate PDF dimensions
          const pdfWidth = 210; // A4 width in mm
          const pdfHeight = 297; // A4 height in mm
          const margin = 10;
          const availableWidth = pdfWidth - margin * 2;
          const availableHeight = pdfHeight - margin * 2;
          
          // Calculate scaling to fit image on page
          const widthRatio = availableWidth / (width / 25.4);
          const heightRatio = availableHeight / (height / 25.4);
          const scale = Math.min(widthRatio, heightRatio, 1);
          
          const imgWidthMm = (width / 25.4) * scale;
          const imgHeightMm = (height / 25.4) * scale;
          
          // Center on page
          const x = (pdfWidth - imgWidthMm) / 2;
          const y = (pdfHeight - imgHeightMm) / 2;
          
          const pdf = new jsPDFClass({
            orientation: width > height ? 'landscape' : 'portrait',
            unit: 'mm',
            format: 'a4'
          });
          
          // Add title
          pdf.setFontSize(14);
          pdf.text('ARCHIE Blueprint', margin, margin - 2);
          
          // Add timestamp
          pdf.setFontSize(8);
          pdf.setTextColor(100);
          pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, margin + 2);
          
          // Add image
          pdf.addImage(imgData, 'PNG', x, y + 8, imgWidthMm, imgHeightMm);
          
          // Add footer
          pdf.setFontSize(7);
          pdf.setTextColor(150);
          const pageCount = pdf.getNumberOfPages();
          for (let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.text(`Page ${i} of ${pageCount}`, pdfWidth / 2, pdfHeight - 5, { align: 'center' });
          }
          
          // Download
          pdf.save(`${filename}.pdf`);
          
          setTimeout(() => {
            URL.revokeObjectURL(url);
            resolve();
          }, 100);
        } catch (pdfError) {
          console.error('PDF library error:', pdfError);
          URL.revokeObjectURL(url);
          reject(new Error('PDF generation requires jsPDF library. Please ensure it is installed.'));
        }
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG image for PDF export'));
      };
      
      img.src = url;
    } catch (error) {
      reject(error);
    }
  });
};

export const getFormattedFilename = (config) => {
  const date = new Date().toISOString().split('T')[0];
  const size = `${config.width}x${config.length}`;
  const bedrooms = `${config.bedrooms}bed`;
  return `ARCHIE-Blueprint-${size}-${bedrooms}-${date}`;
};
