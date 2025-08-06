#!/bin/bash

# This script fixes exports in Docker build
# It creates the correct TypeScript export files for API types

set -e

# Make sure the models directory exists
mkdir -p /client/src/test-analytics-api/generated/models

# Create a clean models directory with each individual type
cd /api/src/generated/models

# Copy all TypeScript files to the client directory
cp *.ts /client/src/test-analytics-api/generated/models/

# Fix the incompatible % character at the end of files
find /client/src/test-analytics-api/generated/models -name "*.ts" -exec sed -i 's/%$//' {} \;

# Dynamically generate the index.ts file based on the actual files in the directory
INDEX_FILE="/client/src/test-analytics-api/generated/models/index.ts"
echo "// Dynamically generated exports by fix-docker-exports.sh" > $INDEX_FILE

# Get all TypeScript files except index.ts and add their exports to index.ts
for file in $(find /client/src/test-analytics-api/generated/models -name "*.ts" | grep -v "index.ts"); do
  basename=$(basename "$file" .ts)
  echo "export * from \"./$basename\";" >> $INDEX_FILE
done

# Create the API compatibility exports
echo '// Generated automatically by fix-docker-exports.sh
export * from "./models";' > /client/src/test-analytics-api/generated/index.ts

echo '// Generated automatically by fix-docker-exports.sh
export * from "./generated/models";' > /client/src/test-analytics-api/index.ts

# Print out the generated exports for debugging
echo "=== Generated index.ts content ==="
cat $INDEX_FILE
echo "=================================="

echo "API exports fixed successfully in Docker build" 