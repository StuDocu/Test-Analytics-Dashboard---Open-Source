# Feature Flags Setup Guide

This guide explains how to configure and use the feature flags system in the Test Analytics Dashboard.

## Overview

The feature flags system allows you to:
- Enable/disable features dynamically without code changes
- Control feature rollouts
- Manage feature availability across environments
- Provide controlled access to experimental features
- Maintain feature stability during development

## Prerequisites

No external services or APIs are required for feature flags. The system uses browser localStorage for persistence and works entirely client-side.

## Step 1: Understanding Feature Flags

### 1.1 Available Feature Flags

The system includes the following feature flags:

#### Page-Level Flags
- `enableBugTracker` - Enable/disable the Bug Tracker page
- `enableTestPyramid` - Enable/disable the Test Pyramids page

#### Test Analytics Tab Flags
- `enableBackendTab` - Enable/disable the Backend tab in Test Analytics
- `enableE2ETestsTab` - Enable/disable the E2E Tests tab in Test Analytics
- `enableIntegrationTestsTab` - Enable/disable the Integration Tests tab in Test Analytics

#### Test Analytics Feature Flags
- `enableDetailedResults` - Enable/disable detailed test results display
- `enableDurationDistribution` - Enable/disable test duration distribution charts
- `enableSlowestTests` - Enable/disable slowest tests table

### 1.2 Default Configuration

All feature flags are **enabled by default**. You can modify the defaults in `client/src/config/featureFlags.ts`:

```typescript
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
```

## Step 2: Local Development Setup

### 2.1 Browser Console Management

The easiest way to manage feature flags during development is through the browser console:

#### View Current Flags
```javascript
console.log(JSON.parse(localStorage.getItem('featureFlags') || '{}'));
```

#### Enable/Disable Features
```javascript
// Disable bug tracker
localStorage.setItem('featureFlags', JSON.stringify({enableBugTracker: false}));

// Enable test pyramid
localStorage.setItem('featureFlags', JSON.stringify({enableTestPyramid: true}));

// Multiple flags at once
localStorage.setItem('featureFlags', JSON.stringify({
  enableBugTracker: false,
  enableBackendTab: true,
  enableDetailedResults: false
}));
```

#### Reset to Defaults
```javascript
localStorage.removeItem('featureFlags');
location.reload();
```

### 2.2 Programmatic Management

You can also manage flags programmatically in your code:

```typescript
import { useFeatureFlags, updateFeatureFlags } from './config/featureFlags';

// In a component
const { flags } = useFeatureFlags();

// Check if a feature is enabled
if (flags.enableBugTracker) {
  // Render bug tracker component
}

// Update feature flags
updateFeatureFlags({ enableBugTracker: false });
```
## Step 4: Feature Flag Usage Patterns

### 4.1 Conditional Rendering

Use feature flags to conditionally render components:

```typescript
import { useFeatureFlags } from './config/featureFlags';

const TestAnalyticsPage = () => {
  const { flags } = useFeatureFlags();
  
  return (
    <div>
      {flags.enableE2ETestsTab && <E2ETestsTab />}
      {flags.enableIntegrationTestsTab && <IntegrationTestsTab />}
      {flags.enableBackendTab && <BackendTab />}
    </div>
  );
};
```

### 4.2 Route Protection

Protect routes based on feature flags:

```typescript
import { useFeatureFlags } from './config/featureFlags';

const ProtectedRoute = ({ children, requiredFlag }) => {
  const { flags } = useFeatureFlags();
  
  if (!flags[requiredFlag]) {
    return <div>Feature not available</div>;
  }
  
  return children;
};

// Usage
<ProtectedRoute requiredFlag="enableBugTracker">
  <BugTrackerPage />
</ProtectedRoute>
```

## Step 5: Custom Configuration

### 5.1 Custom Feature Flags

Add new feature flags to the system:

1. **Update the interface** in `featureFlags.ts`:
```typescript
export interface FeatureFlags {
  // ... existing flags
  enableNewFeature: boolean;
}
```

2. **Add to default configuration**:
```typescript
export const defaultFeatureFlags: FeatureFlags = {
  // ... existing defaults
  enableNewFeature: false, // Disabled by default
};
```

3. **Use in components**:
```typescript
const { flags } = useFeatureFlags();

if (flags.enableNewFeature) {
  // New feature logic
}
```

### Common Issues

#### 1. Feature Flag Not Working

**Problem**: Feature flag changes not taking effect
**Solution**:
- Refresh the page after changing flags
- Check browser console for errors
- Verify localStorage is working
- Clear browser cache

#### 2. Flags Reset on Page Reload

**Problem**: Feature flags reset to defaults
**Solution**:
- Check localStorage permissions
- Verify flag persistence logic
- Ensure no code is clearing localStorage
- Check for conflicting localStorage usage

#### 3. TypeScript Errors

**Problem**: TypeScript errors with feature flags
**Solution**:
- Update feature flag interface
- Check flag property names
- Verify import statements
- Ensure proper typing

### Debug Commands

```javascript
// Check current flags
console.log(JSON.parse(localStorage.getItem('featureFlags') || '{}'));

// Enable all flags
localStorage.setItem('featureFlags', JSON.stringify({
  enableBugTracker: true,
  enableTestPyramid: true,
  enableBackendTab: true,
  enableE2ETestsTab: true,
  enableIntegrationTestsTab: true,
  enableDetailedResults: true,
  enableDurationDistribution: true,
  enableSlowestTests: true
}));

// Disable all flags
localStorage.setItem('featureFlags', JSON.stringify({
  enableBugTracker: false,
  enableTestPyramid: false,
  enableBackendTab: false,
  enableE2ETestsTab: false,
  enableIntegrationTestsTab: false,
  enableDetailedResults: false,
  enableDurationDistribution: false,
  enableSlowestTests: false
}));

// Clear all flags (reset to defaults)
localStorage.removeItem('featureFlags');
location.reload();
```