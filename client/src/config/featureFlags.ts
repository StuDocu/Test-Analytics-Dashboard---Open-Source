export interface FeatureFlags {
  // Pages
  enableBugTracker: boolean;
  enableTestPyramid: boolean;
  
  // Test Analytics Tabs
  enableBackendTab: boolean;
  enableE2ETestsTab: boolean;
  enableIntegrationTestsTab: boolean;
  
  // Test Analytics Features
  enableDetailedResults: boolean;
  enableDurationDistribution: boolean;
  enableSlowestTests: boolean;
}

// Default feature flag values
export const defaultFeatureFlags: FeatureFlags = {
  // Pages - enabled by default
  enableBugTracker: true,
  enableTestPyramid: true,
  
  // Test Analytics Tabs - enabled by default
  enableBackendTab: true,
  enableE2ETestsTab: true,
  enableIntegrationTestsTab: true,
  
  // Test Analytics Features - enabled by default
  enableDetailedResults: true,
  enableDurationDistribution: true,
  enableSlowestTests: true,
};

// Get feature flags from environment or local storage
export function getFeatureFlags(): FeatureFlags {
  try {
    const storedFlags = localStorage.getItem('featureFlags');
    if (storedFlags) {
      return { ...defaultFeatureFlags, ...JSON.parse(storedFlags) };
    }
  } catch (error) {
    console.error('Error reading feature flags:', error);
  }
  return defaultFeatureFlags;
}

// Update feature flags in local storage
export function updateFeatureFlags(flags: Partial<FeatureFlags>): void {
  try {
    const currentFlags = getFeatureFlags();
    const newFlags = { ...currentFlags, ...flags };
    localStorage.setItem('featureFlags', JSON.stringify(newFlags));
  } catch (error) {
    console.error('Error updating feature flags:', error);
  }
}

// Hook to use feature flags
export function useFeatureFlags() {
  return {
    flags: getFeatureFlags(),
    updateFlags: updateFeatureFlags,
  };
} 