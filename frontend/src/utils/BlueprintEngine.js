/**
 * BlueprintEngine.js - Core CAD-like Blueprint Generation System
 * Handles architectural entity management, transformations, and rendering
 */

export class BlueprintEngine {
  constructor(plotWidth, plotLength, scale = 6) {
    this.plotWidth = plotWidth;
    this.plotLength = plotLength;
    this.scale = scale;
    this.entities = [];
    this.layers = new Map();
    this.gridSize = 12; // 1 foot grid by default
    this.snapToGrid = true;
    this.init();
  }

  init() {
    // Initialize default layers
    this.createLayer('0', '#ffffff', 'continuous', 1);
    this.createLayer('Walls', '#ffffff', 'continuous', 2.5);
    this.createLayer('Doors', '#ffeb99', 'continuous', 1.5);
    this.createLayer('Windows', '#87ceeb', 'continuous', 1.5);
    this.createLayer('Annotations', '#a2a2a7', 'continuous', 1);
    this.createLayer('Dimensions', '#ffd700', 'continuous', 1);
    this.createLayer('Hidden', '#636366', 'dashed', 1);
  }

  createLayer(name, color, lineStyle = 'continuous', lineWeight = 1) {
    this.layers.set(name, {
      name,
      color,
      lineStyle,
      lineWeight,
      visible: true,
      locked: false,
      entities: []
    });
  }

  // Add entity to blueprint
  addEntity(entity) {
    entity.id = entity.id || `entity-${Date.now()}-${Math.random()}`;
    entity.layer = entity.layer || '0';
    this.entities.push(entity);

    if (this.layers.has(entity.layer)) {
      this.layers.get(entity.layer).entities.push(entity.id);
    }

    return entity;
  }

  // Add wall segment
  addWall(x1, y1, x2, y2, thickness = 8) {
    const wall = {
      type: 'wall',
      x1: this.snapToGrid ? Math.round(x1 / this.gridSize) * this.gridSize : x1,
      y1: this.snapToGrid ? Math.round(y1 / this.gridSize) * this.gridSize : y1,
      x2: this.snapToGrid ? Math.round(x2 / this.gridSize) * this.gridSize : x2,
      y2: this.snapToGrid ? Math.round(y2 / this.gridSize) * this.gridSize : y2,
      thickness,
      layer: 'Walls',
      length: this.calculateDistance(x1, y1, x2, y2)
    };
    return this.addEntity(wall);
  }

  // Add door
  addDoor(x, y, width, orientation = 'horizontal', doorType = 'swing') {
    const door = {
      type: 'door',
      x,
      y,
      width,
      orientation,
      doorType,
      layer: 'Doors'
    };
    return this.addEntity(door);
  }

  // Add window
  addWindow(x, y, width, orientation = 'horizontal') {
    const window = {
      type: 'window',
      x,
      y,
      width,
      orientation,
      layer: 'Windows'
    };
    return this.addEntity(window);
  }

  // Add text annotation
  addText(x, y, text, fontSize = 12, layer = 'Annotations') {
    const annotation = {
      type: 'text',
      x,
      y,
      text,
      fontSize,
      layer
    };
    return this.addEntity(annotation);
  }

  // Add dimension line
  addDimension(x1, y1, x2, y2, offset = 20, label = null) {
    const distance = this.calculateDistance(x1, y1, x2, y2);
    const ftDistance = (distance / this.scale).toFixed(1);

    const dimension = {
      type: 'dimension',
      x1,
      y1,
      x2,
      y2,
      offset,
      label: label || `${ftDistance}'`,
      layer: 'Dimensions'
    };
    return this.addEntity(dimension);
  }

  // Calculate distance between two points
  calculateDistance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  }

  // Get all entities for a layer
  getEntitiesByLayer(layerName) {
    const layer = this.layers.get(layerName);
    if (!layer) return [];
    return this.entities.filter(e => e.id && layer.entities.includes(e.id));
  }

  // Delete entity
  deleteEntity(entityId) {
    const index = this.entities.findIndex(e => e.id === entityId);
    if (index > -1) {
      const entity = this.entities[index];
      if (this.layers.has(entity.layer)) {
        const layer = this.layers.get(entity.layer);
        layer.entities = layer.entities.filter(id => id !== entityId);
      }
      this.entities.splice(index, 1);
      return true;
    }
    return false;
  }

  // Move entity
  moveEntity(entityId, dx, dy) {
    const entity = this.entities.find(e => e.id === entityId);
    if (!entity) return false;

    if (entity.type === 'wall') {
      entity.x1 += dx;
      entity.y1 += dy;
      entity.x2 += dx;
      entity.y2 += dy;
    } else if (['door', 'window', 'text', 'dimension'].includes(entity.type)) {
      entity.x += dx;
      entity.y += dy;
      if (entity.x1 !== undefined) entity.x1 += dx;
      if (entity.y1 !== undefined) entity.y1 += dy;
      if (entity.x2 !== undefined) entity.x2 += dx;
      if (entity.y2 !== undefined) entity.y2 += dy;
    }
    return true;
  }

  // Toggle layer visibility
  toggleLayer(layerName) {
    const layer = this.layers.get(layerName);
    if (layer) {
      layer.visible = !layer.visible;
      return layer.visible;
    }
    return false;
  }

  // Export to JSON format
  exportJSON() {
    return {
      plotWidth: this.plotWidth,
      plotLength: this.plotLength,
      scale: this.scale,
      entities: this.entities,
      layers: Array.from(this.layers.entries()).map(([name, layer]) => ({
        name,
        ...layer
      }))
    };
  }

  // Import from JSON format
  importJSON(data) {
    this.plotWidth = data.plotWidth;
    this.plotLength = data.plotLength;
    this.scale = data.scale;
    this.entities = data.entities || [];
    this.layers.clear();
    (data.layers || []).forEach(layer => {
      const { name, ...props } = layer;
      this.layers.set(name, props);
    });
  }

  // Generate statistics
  getStatistics() {
    const stats = {
      totalEntities: this.entities.length,
      entityByType: {},
      entityByLayer: {}
    };

    this.entities.forEach(e => {
      stats.entityByType[e.type] = (stats.entityByType[e.type] || 0) + 1;
      stats.entityByLayer[e.layer] = (stats.entityByLayer[e.layer] || 0) + 1;
    });

    return stats;
  }

  // Calculate total wall length
  getTotalWallLength() {
    return this.entities
      .filter(e => e.type === 'wall')
      .reduce((sum, wall) => sum + wall.length, 0);
  }

  // Count doors and windows
  countElements() {
    return {
      doors: this.entities.filter(e => e.type === 'door').length,
      windows: this.entities.filter(e => e.type === 'window').length,
      walls: this.entities.filter(e => e.type === 'wall').length
    };
  }
}

export default BlueprintEngine;
