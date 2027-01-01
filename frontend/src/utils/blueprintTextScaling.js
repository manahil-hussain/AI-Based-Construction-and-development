// Unified text scaling and label-rendering logic for ALL blueprint generation methods
// Ensures identical visual text size and readability for manually generated and budget-generated blueprints
// Font sizes scale based on canvas/viewport size, NOT room dimensions

// ===== READABLE FONT SIZE BOUNDARIES =====
// Increased ranges for better visibility and understandability
const MIN_NAME_FONT = 16;      // Absolute minimum for room names (never smaller)
const MAX_NAME_FONT = 26;      // Absolute maximum for room names (prevents overcrowding)
const MIN_DIM_FONT = 12;       // Absolute minimum for dimension text (never smaller)
const MAX_DIM_FONT = 18;       // Absolute maximum for dimension text (prevents overcrowding)

// ===== OPTIMAL BASELINE SIZES =====
// These are the "sweet spot" sizes that work well across ALL blueprint types
const OPTIMAL_NAME_FONT = 18;  // Best readability for room labels - LARGER
const OPTIMAL_DIM_FONT = 13;   // Best readability for dimension annotations - LARGER

export const calculateTextScaling = (canvasWidth, canvasHeight, scale = 6) => {
  // Calculate canvas area to determine appropriate text size
  // This approach ensures text remains consistent regardless of:
  // - Plot dimensions (30x60 or 50x100)
  // - Budget constraints (small vs large layouts)
  // - Room sizes (different multipliers from AI adjustments)
  
  const canvasArea = canvasWidth * canvasHeight;
  
  // Normalize canvas size to a reference value using geometric mean
  // Reference: 400x300px canvas = baseline
  const referenceArea = 400 * 300;  // ~120,000
  const areaNormalizationFactor = Math.sqrt(canvasArea / referenceArea);
  
  // Determine scale factor with controlled range (0.8 to 1.2)
  // This means text varies by ±20% based on canvas size for better visibility
  const scaleFactor = Math.max(0.8, Math.min(1.2, areaNormalizationFactor));
  
  // Calculate final font sizes using optimal baseline + controlled variance
  // Formula: OptimalSize + (ScaleFactor - 0.8) * Range
  // This keeps text within readable bounds while being clearly visible
  const nameFont = OPTIMAL_NAME_FONT + (scaleFactor - 0.8) * 10;
  const dimFont = OPTIMAL_DIM_FONT + (scaleFactor - 0.8) * 8;
  
  // Clamp to min/max for guaranteed readability across all scenarios
  const finalNameFont = Math.max(MIN_NAME_FONT, Math.min(MAX_NAME_FONT, Math.round(nameFont)));
  const finalDimFont = Math.max(MIN_DIM_FONT, Math.min(MAX_DIM_FONT, Math.round(dimFont)));
  
  return {
    // Font sizes (always between 16-26px for names, 12-18px for dimensions)
    nameFont: finalNameFont,
    dimFont: finalDimFont,
    
    // Font weights for clarity and prominence
    nameWeight: 700,
    dimWeight: 600,
    
    // Letter spacing for better character separation and readability
    nameLetterSpacing: '0.5px',
    dimLetterSpacing: '0.3px',
    
    // Text shadow for visibility on dark blueprint backgrounds
    textShadow: '0 2px 3px rgba(0, 0, 0, 0.95)',
    
    // Consistent font family - system fonts for best cross-platform rendering
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    
    // Debug info (optional, can be removed)
    scaleFactor: scaleFactor.toFixed(2)
  };
};

// Export constants for reference
export const TEXT_SCALING_CONSTANTS = {
  MIN_NAME_FONT,
  MAX_NAME_FONT,
  MIN_DIM_FONT,
  MAX_DIM_FONT,
  OPTIMAL_NAME_FONT,
  OPTIMAL_DIM_FONT
};
