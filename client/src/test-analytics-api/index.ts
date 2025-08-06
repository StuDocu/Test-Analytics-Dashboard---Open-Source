// This file provides a compatibility layer for the types
// It works in both development and production environments

// Simple direct export for TypeScript type checking
export * from '../../../api/src/generated/models';

// Note: In Docker production builds, this file is replaced with a direct export