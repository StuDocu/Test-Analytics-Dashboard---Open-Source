const fs = require('fs');
const path = require('path');

// Directory containing generated files
const generatedDir = path.join(__dirname, '../src/generated');

// Add @ts-nocheck to generated client files to avoid TypeScript errors
const clientDir = path.join(generatedDir, 'client');
if (fs.existsSync(clientDir)) {
  const clientFiles = fs.readdirSync(clientDir).filter(file => file.endsWith('.ts'));
  
  clientFiles.forEach(file => {
    const filePath = path.join(clientDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    if (!content.includes('@ts-nocheck')) {
      const modifiedContent = '// @ts-nocheck\n' + content;
      fs.writeFileSync(filePath, modifiedContent);
      console.log(`Adding @ts-nocheck to ${filePath}`);
    }
  });
}

// Fix any '%' characters at the end of generated model files
const modelsDir = path.join(generatedDir, 'models');
if (fs.existsSync(modelsDir)) {
  const modelFiles = fs.readdirSync(modelsDir).filter(file => file.endsWith('.ts'));
  
  modelFiles.forEach(file => {
    const filePath = path.join(modelsDir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Remove trailing % character if it exists
    if (content.endsWith('%')) {
      content = content.slice(0, -1);
      fs.writeFileSync(filePath, content);
      console.log(`Fixed trailing % character in ${filePath}`);
    }
  });
}

// Create or update export files for client compatibility
try {
  // Ensure the client compatibility directories exist
  const clientSrcDir = path.join(__dirname, '../../client/src');
  const clientApiDir = path.join(clientSrcDir, 'test-analytics-api');
  const clientGeneratedDir = path.join(clientApiDir, 'generated');
  
  // Create directories if they don't exist
  if (!fs.existsSync(clientSrcDir)) {
    console.log("Client src directory not found. Skipping compatibility files creation.");
  } else {
    if (!fs.existsSync(clientApiDir)) {
      fs.mkdirSync(clientApiDir, { recursive: true });
    }
    
    if (!fs.existsSync(clientGeneratedDir)) {
      fs.mkdirSync(clientGeneratedDir, { recursive: true });
    }
    
    // Create compatibility files that work in both development and Docker
    // Using ES Module syntax for TypeScript compatibility
    const indexContent = `// This file provides a compatibility layer for the types
// It works in both development and production environments

// Simple direct export for TypeScript type checking
export * from '../../../api/src/generated/models';

// Note: In Docker production builds, this file is replaced with a direct export`;

    const modelsContent = `// This file provides compatibility for direct imports from generated/models
// It works in both development and production environments

// Direct export from the API project
export * from '../../../../api/src/generated/models';

// Note: In Docker production builds, this file is replaced with actual generated code`;

    // Write the files
    fs.writeFileSync(path.join(clientApiDir, 'index.ts'), indexContent);
    fs.writeFileSync(path.join(clientGeneratedDir, 'models.ts'), modelsContent);
    
    // Create the generated folder index
    const genIndexContent = `// This file provides a compatibility layer for importing from 'generated'
// It works in both development and production environments

// Direct export all models
export * from './models';
`;

    fs.writeFileSync(path.join(clientGeneratedDir, 'index.ts'), genIndexContent);
    
    console.log("Created compatibility files for client development.");
  }
} catch (error) {
  console.error("Error creating client compatibility files:", error);
}

console.log("Done fixing generated files."); 