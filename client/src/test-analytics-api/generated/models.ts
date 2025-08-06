// This file provides compatibility for direct imports from generated/models
// It works in both development and production environments

// Direct export from the API project
export * from '../../../../api/src/generated/models';

// Note: In Docker production builds, this file is replaced with actual generated code