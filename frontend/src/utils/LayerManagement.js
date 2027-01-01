/**
 * LayerManagement.js - AutoCAD-like Layer System
 * Manages layer properties, visibility, locking, and entity organization
 */

export class LayerManagement {
  constructor() {
    this.layers = new Map();
    this.activeLayer = null;
    this.init();
  }

  init() {
    // Initialize standard architectural layers
    this.createLayer({
      name: '0',
      color: '#ffffff',
      lineType: 'continuous',
      lineWeight: 1,
      description: 'Default layer'
    });

    this.createLayer({
      name: 'A-WALL',
      color: '#ffffff',
      lineType: 'continuous',
      lineWeight: 2.5,
      description: 'Structural walls'
    });

    this.createLayer({
      name: 'A-DOOR',
      color: '#ffeb99',
      lineType: 'continuous',
      lineWeight: 1.5,
      description: 'Door symbols'
    });

    this.createLayer({
      name: 'A-WIND',
      color: '#87ceeb',
      lineType: 'continuous',
      lineWeight: 1.5,
      description: 'Window symbols'
    });

    this.createLayer({
      name: 'A-FLOR',
      color: '#d1d1d6',
      lineType: 'continuous',
      lineWeight: 1,
      description: 'Floor patterns'
    });

    this.createLayer({
      name: 'A-GLUE',
      color: '#636366',
      lineType: 'dashed',
      lineWeight: 0.5,
      description: 'Grid and guide lines'
    });

    this.createLayer({
      name: 'A-ANNO-DIMS',
      color: '#ffd700',
      lineType: 'continuous',
      lineWeight: 0.75,
      description: 'Dimensions'
    });

    this.createLayer({
      name: 'A-ANNO-TEXT',
      color: '#a2a2a7',
      lineType: 'continuous',
      lineWeight: 0.75,
      description: 'Text annotations'
    });

    this.createLayer({
      name: 'A-ANNO-SYMB',
      color: '#e5e5ea',
      lineType: 'continuous',
      lineWeight: 0.75,
      description: 'Symbols and markers'
    });

    this.createLayer({
      name: 'HIDDEN',
      color: '#636366',
      lineType: 'dashed',
      lineWeight: 0.75,
      description: 'Hidden lines'
    });

    this.activeLayer = '0';
  }

  /**
   * Create new layer
   */
  createLayer({
    name,
    color = '#ffffff',
    lineType = 'continuous',
    lineWeight = 1,
    description = '',
    visible = true,
    locked = false,
    frozen = false
  }) {
    if (this.layers.has(name)) {
      return false; // Layer already exists
    }

    this.layers.set(name, {
      name,
      color,
      lineType,
      lineWeight,
      description,
      visible,
      locked,
      frozen,
      entities: [],
      createdAt: new Date()
    });

    return true;
  }

  /**
   * Get layer by name
   */
  getLayer(name) {
    return this.layers.get(name);
  }

  /**
   * Get all layers
   */
  getAllLayers() {
    return Array.from(this.layers.values());
  }

  /**
   * Delete layer
   */
  deleteLayer(name) {
    if (name === '0' || name === 'DEFPOINTS') {
      return false; // Cannot delete default layers
    }

    if (this.activeLayer === name) {
      this.activeLayer = '0';
    }

    return this.layers.delete(name);
  }

  /**
   * Set active layer
   */
  setActiveLayer(name) {
    if (this.layers.has(name)) {
      this.activeLayer = name;
      return true;
    }
    return false;
  }

  /**
   * Get active layer
   */
  getActiveLayer() {
    return this.layers.get(this.activeLayer);
  }

  /**
   * Toggle layer visibility
   */
  toggleLayerVisibility(name) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.visible = !layer.visible;
      return layer.visible;
    }
    return false;
  }

  /**
   * Set layer visibility
   */
  setLayerVisibility(name, visible) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.visible = visible;
      return true;
    }
    return false;
  }

  /**
   * Lock/Unlock layer
   */
  toggleLayerLock(name) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.locked = !layer.locked;
      return layer.locked;
    }
    return false;
  }

  /**
   * Freeze/Unfreeze layer (frozen = hidden and locked)
   */
  toggleLayerFreeze(name) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.frozen = !layer.frozen;
      if (layer.frozen) {
        layer.visible = false;
        layer.locked = true;
      }
      return layer.frozen;
    }
    return false;
  }

  /**
   * Change layer color
   */
  setLayerColor(name, color) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.color = color;
      return true;
    }
    return false;
  }

  /**
   * Change layer line type
   */
  setLayerLineType(name, lineType) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.lineType = lineType;
      return true;
    }
    return false;
  }

  /**
   * Change layer line weight
   */
  setLayerLineWeight(name, lineWeight) {
    const layer = this.layers.get(name);
    if (layer) {
      layer.lineWeight = lineWeight;
      return true;
    }
    return false;
  }

  /**
   * Isolate layer (hide all others)
   */
  isolateLayer(name) {
    this.layers.forEach(layer => {
      layer.visible = layer.name === name;
    });
    this.setActiveLayer(name);
  }

  /**
   * Show all layers
   */
  showAllLayers() {
    this.layers.forEach(layer => {
      layer.visible = true;
      layer.frozen = false;
    });
  }

  /**
   * Hide all layers except specified
   */
  hideAllLayersExcept(names) {
    const layerNames = Array.isArray(names) ? names : [names];
    this.layers.forEach(layer => {
      layer.visible = layerNames.includes(layer.name);
    });
  }

  /**
   * Add entity to layer
   */
  addEntityToLayer(layerName, entityId) {
    const layer = this.layers.get(layerName);
    if (layer && !layer.entities.includes(entityId)) {
      layer.entities.push(entityId);
      return true;
    }
    return false;
  }

  /**
   * Remove entity from layer
   */
  removeEntityFromLayer(layerName, entityId) {
    const layer = this.layers.get(layerName);
    if (layer) {
      layer.entities = layer.entities.filter(id => id !== entityId);
      return true;
    }
    return false;
  }

  /**
   * Get all entities on layer
   */
  getLayerEntities(layerName) {
    const layer = this.layers.get(layerName);
    return layer ? layer.entities : [];
  }

  /**
   * Export layer settings to JSON
   */
  exportLayers() {
    const layers = [];
    this.layers.forEach(layer => {
      layers.push({
        name: layer.name,
        color: layer.color,
        lineType: layer.lineType,
        lineWeight: layer.lineWeight,
        description: layer.description,
        visible: layer.visible,
        locked: layer.locked,
        frozen: layer.frozen
      });
    });
    return layers;
  }

  /**
   * Import layer settings from JSON
   */
  importLayers(layersData) {
    this.layers.clear();
    layersData.forEach(layerData => {
      this.createLayer(layerData);
    });
  }

  /**
   * Get layer statistics
   */
  getStatistics() {
    const stats = {
      totalLayers: this.layers.size,
      visibleLayers: 0,
      frozenLayers: 0,
      lockedLayers: 0,
      totalEntities: 0
    };

    this.layers.forEach(layer => {
      if (layer.visible) stats.visibleLayers++;
      if (layer.frozen) stats.frozenLayers++;
      if (layer.locked) stats.lockedLayers++;
      stats.totalEntities += layer.entities.length;
    });

    return stats;
  }
}

export default LayerManagement;
