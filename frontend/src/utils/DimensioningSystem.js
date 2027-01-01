/**
 * DimensioningSystem.js - Professional Architectural Dimensioning
 * Handles dimension placement, formatting, and automatic alignment
 */

export class DimensioningSystem {
  constructor(scale = 6) {
    this.scale = scale;
    this.dimensions = [];
    this.gridSize = 12;
    this.minDimensionSpacing = 30;
  }

  /**
   * Create dimension line between two points
   */
  createDimension(x1, y1, x2, y2, options = {}) {
    const {
      offset = 40,
      side = 'top',
      precision = 1,
      format = 'imperial', // 'imperial' | 'metric'
      showTick = true,
      showArrows = true
    } = options;

    const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    const distanceInFeet = distance / this.scale;

    let label = '';
    if (format === 'imperial') {
      const feet = Math.floor(distanceInFeet);
      const inches = Math.round((distanceInFeet - feet) * 12);
      label = feet > 0 
        ? (inches > 0 ? `${feet}'-${inches}"` : `${feet}'`)
        : `${inches}"`;
    } else {
      label = `${(distanceInFeet * 0.3048).toFixed(precision)}m`;
    }

    return {
      x1,
      y1,
      x2,
      y2,
      offset,
      side,
      label,
      distance: distanceInFeet,
      showTick,
      showArrows,
      format
    };
  }

  /**
   * Create continuous dimension string (chain dimensions)
   */
  createChainDimensions(points, options = {}) {
    const dimensions = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      dimensions.push(this.createDimension(x1, y1, x2, y2, options));
    }
    return dimensions;
  }

  /**
   * Create aligned dimension (parallel to geometry)
   */
  createAlignedDimension(x1, y1, x2, y2, offset = 30) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const perpAngle = angle + Math.PI / 2;

    const offsetX = Math.cos(perpAngle) * offset;
    const offsetY = Math.sin(perpAngle) * offset;

    return {
      x1: x1 + offsetX,
      y1: y1 + offsetY,
      x2: x2 + offsetX,
      y2: y2 + offsetY,
      alignedX1: x1,
      alignedY1: y1,
      alignedX2: x2,
      alignedY2: y2,
      angle,
      type: 'aligned'
    };
  }

  /**
   * Create ordinate dimensions (datum-based)
   */
  createOrdinateDimensions(points, datumX = 0, datumY = 0, options = {}) {
    const dimensions = [];
    
    points.forEach((point, index) => {
      const [x, y] = point;
      const xDist = (x - datumX) / this.scale;
      const yDist = (y - datumY) / this.scale;

      dimensions.push({
        type: 'ordinate',
        x: x + options.offsetX || 50,
        y: y,
        xValue: xDist.toFixed(1),
        yValue: yDist.toFixed(1)
      });
    });

    return dimensions;
  }

  /**
   * Auto-dimension a room (perimeter dimensions)
   */
  autoRoomDimensions(x, y, width, height, options = {}) {
    const { offset = 30, format = 'imperial', precision = 1 } = options;
    const dimensions = [];

    // Top dimension (width)
    const topDim = this.createDimension(x, y - offset, x + width, y - offset, {
      offset: 0,
      side: 'top',
      format,
      precision
    });
    dimensions.push(topDim);

    // Bottom dimension (width)
    const bottomDim = this.createDimension(
      x, 
      y + height + offset, 
      x + width, 
      y + height + offset, 
      {
        offset: 0,
        side: 'bottom',
        format,
        precision
      }
    );
    dimensions.push(bottomDim);

    // Left dimension (height)
    const leftDim = this.createDimension(x - offset, y, x - offset, y + height, {
      offset: 0,
      side: 'left',
      format,
      precision
    });
    dimensions.push(leftDim);

    // Right dimension (height)
    const rightDim = this.createDimension(
      x + width + offset,
      y,
      x + width + offset,
      y + height,
      {
        offset: 0,
        side: 'right',
        format,
        precision
      }
    );
    dimensions.push(rightDim);

    return dimensions;
  }

  /**
   * Format dimension text for display
   */
  formatDimensionText(distance, format = 'imperial', precision = 1) {
    if (format === 'imperial') {
      const feet = Math.floor(distance);
      const inches = Math.round((distance - feet) * 12);
      
      if (feet === 0) return `${inches}"`;
      if (inches === 0) return `${feet}'`;
      return `${feet}'-${inches}"`;
    } else {
      return `${(distance * 0.3048).toFixed(precision)}m`;
    }
  }

  /**
   * Create angular dimension
   */
  createAngularDimension(x1, y1, x2, y2, x3, y3, radius = 50) {
    const angle1 = Math.atan2(y2 - y1, x2 - x1);
    const angle2 = Math.atan2(y3 - y1, x3 - x1);
    let angleDiff = (angle2 - angle1) * (180 / Math.PI);
    
    if (angleDiff < 0) angleDiff += 360;
    if (angleDiff > 180) angleDiff = 360 - angleDiff;

    const midAngle = angle1 + (angle2 - angle1) / 2;
    const arcX = x1 + Math.cos(midAngle) * radius;
    const arcY = y1 + Math.sin(midAngle) * radius;

    return {
      type: 'angular',
      x1,
      y1,
      x2,
      y2,
      x3,
      y3,
      radius,
      angle: angleDiff.toFixed(1),
      labelX: arcX,
      labelY: arcY
    };
  }

  /**
   * Add room area annotation
   */
  createAreaAnnotation(x, y, width, height) {
    const area = (width / this.scale) * (height / this.scale);
    const sqYards = (area / 9).toFixed(1);
    
    return {
      type: 'area',
      x: x + width / 2,
      y: y + height / 2,
      text: `${area.toFixed(0)} Sq.Ft.\n${sqYards} Sq.Yards`,
      area
    };
  }

  /**
   * Check dimension collision
   */
  checkCollision(dim1, dim2, minDistance = 20) {
    const midX1 = (dim1.x1 + dim1.x2) / 2;
    const midY1 = (dim1.y1 + dim1.y2) / 2;
    const midX2 = (dim2.x1 + dim2.x2) / 2;
    const midY2 = (dim2.y1 + dim2.y2) / 2;

    const distance = Math.sqrt(Math.pow(midX2 - midX1, 2) + Math.pow(midY2 - midY1, 2));
    return distance < minDistance;
  }

  /**
   * Adjust dimension position to avoid collision
   */
  adjustDimensionForCollision(dimension, existingDimensions, maxOffset = 100) {
    let currentOffset = dimension.offset || 40;
    let adjustedDim = { ...dimension };

    for (let i = 0; i < 5; i++) {
      let hasCollision = false;
      
      for (const existing of existingDimensions) {
        if (this.checkCollision(adjustedDim, existing, 15)) {
          hasCollision = true;
          break;
        }
      }

      if (!hasCollision) return adjustedDim;

      currentOffset += 20;
      if (currentOffset > maxOffset) break;

      adjustedDim = {
        ...dimension,
        offset: currentOffset
      };
    }

    return adjustedDim;
  }

  /**
   * Create scale indicator/ruler
   */
  createScaleIndicator(x, y, length = 60, scaleRatio = 1) {
    const segments = 6;
    const segmentLength = length / segments;
    const segmentFeet = (segmentLength / this.scale) * scaleRatio;

    return {
      type: 'scale',
      x,
      y,
      length,
      segmentLength,
      segments,
      segmentFeet: segmentFeet.toFixed(1),
      label: `1 inch = ${segmentFeet.toFixed(1)}'`
    };
  }
}

export default DimensioningSystem;
