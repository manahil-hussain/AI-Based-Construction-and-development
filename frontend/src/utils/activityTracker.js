// Activity tracking utility for logging user activities

const STORAGE_KEY = 'archie_user_activities';
const MAX_ACTIVITIES = 1000; // Limit stored activities to prevent localStorage overflow

// Activity types
export const ACTIVITY_TYPES = {
  VISIT_SITE: 'VISIT_SITE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  VISIT_LANDING: 'VISIT_LANDING',
  VISIT_DASHBOARD: 'VISIT_DASHBOARD',
  SWITCH_TAB: 'SWITCH_TAB',
  GENERATE_BLUEPRINT: 'GENERATE_BLUEPRINT',
  ADD_CUSTOM_ROOM: 'ADD_CUSTOM_ROOM',
  DELETE_ELEMENT: 'DELETE_ELEMENT',
  REFINE_CONFIG: 'REFINE_CONFIG',
  SELECT_ROOM: 'SELECT_ROOM',
  VIEW_ESTIMATES: 'VIEW_ESTIMATES',
  VIEW_ECO_AUDIT: 'VIEW_ECO_AUDIT',
  VIEW_RENDERS: 'VIEW_RENDERS'
};

export const getActivities = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading activities:', error);
    return [];
  }
};

export const logActivity = (activityType, details = {}) => {
  try {
    const activities = getActivities();
    
    const newActivity = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type: activityType,
      details,
      userAgent: navigator.userAgent.substring(0, 100)
    };

    // Add new activity to the beginning
    activities.unshift(newActivity);

    // Keep only the latest activities
    if (activities.length > MAX_ACTIVITIES) {
      activities.length = MAX_ACTIVITIES;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    return newActivity;
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

export const clearActivities = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing activities:', error);
  }
};

export const getActivityLabel = (activityType) => {
  const labels = {
    VISIT_SITE: 'Site Visit',
    LOGIN: 'User Login',
    LOGOUT: 'User Logout',
    VISIT_LANDING: 'Visited Landing Page',
    VISIT_DASHBOARD: 'Entered Dashboard',
    SWITCH_TAB: 'Switched Tab',
    GENERATE_BLUEPRINT: 'Generated Blueprint',
    ADD_CUSTOM_ROOM: 'Added Custom Room',
    DELETE_ELEMENT: 'Deleted Element',
    REFINE_CONFIG: 'Refined Configuration',
    SELECT_ROOM: 'Selected Room',
    VIEW_ESTIMATES: 'Viewed Cost Estimates',
    VIEW_ECO_AUDIT: 'Viewed Eco Audit',
    VIEW_RENDERS: 'Viewed 3D Renders'
  };
  return labels[activityType] || activityType;
};

export const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const getActivityDescription = (activity) => {
  const { type, details } = activity;
  
  switch (type) {
    case ACTIVITY_TYPES.SWITCH_TAB:
      return `Switched to ${details.tab || 'unknown'} tab`;
    case ACTIVITY_TYPES.ADD_CUSTOM_ROOM:
      return `Added room: ${details.roomName || 'Custom Room'}`;
    case ACTIVITY_TYPES.DELETE_ELEMENT:
      return `Deleted element: ${details.elementName || 'Unknown'}`;
    case ACTIVITY_TYPES.REFINE_CONFIG:
      return `Updated config: ${details.key || 'Unknown'}`;
    case ACTIVITY_TYPES.SELECT_ROOM:
      return `Selected room: ${details.roomName || 'Unknown'}`;
    default:
      return getActivityLabel(type);
  }
};
