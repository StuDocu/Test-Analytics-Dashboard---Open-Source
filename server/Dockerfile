# Stage 1: Build API and generate models
FROM node:23-slim AS api-builder
WORKDIR /api
# Copy API package.json and install dependencies
COPY api/package*.json ./
RUN npm install

# Copy root tsconfig.json first to support the api/tsconfig.json which extends it
COPY tsconfig.json /tsconfig.json

# Copy API source code and generate models
COPY api/ ./
# Run both model generation and compatibility setup
RUN npm run generate
RUN npm run setup-compatibility
RUN npm run build

# Stage 2: Build the server
FROM node:23-slim AS server-builder
WORKDIR /app

# Copy package files and install dependencies
COPY server/package*.json ./
RUN npm install

# Copy root tsconfig.json to support the server tsconfig.json which extends it
COPY tsconfig.json /tsconfig.json

# Copy the API directory to match the path references in server's tsconfig.json
COPY --from=api-builder /api /api

# Copy server source code and tsconfig.json
COPY server/ ./

# Copy the API generated models
COPY --from=api-builder /api/src/generated ./src/test-analytics-api/generated

# Fix references in tsconfig.json that point to "../api"
RUN sed -i 's/"path": "..\/api"/"path": "\/api"/g' ./tsconfig.json

# Build the server
RUN npm run build

# Stage 3: Production runtime
FROM node:23-slim
WORKDIR /app

# Set environment variables
ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=384"
ENV AWS_USE_IAM_ROLE=true

# Copy package files for production
COPY server/package*.json ./

# Install only production dependencies
RUN npm install --only=production

# Copy built files
COPY --from=server-builder /app/dist ./dist
COPY --from=server-builder /app/src/test-analytics-api ./src/test-analytics-api

# Create directories for credentials
RUN mkdir -p /app/credentials

# Create or copy the environment file
#COPY server/.env ./.env
# Add start:prod script to package.json if it doesn't exist
RUN if ! grep -q "start:prod" package.json; then \
    sed -i 's/"scripts": {/"scripts": {\n    "start:prod": "node dist\/server.js",/g' package.json; \
fi

# Expose the port your server runs on
EXPOSE 3002

# Define a volume for Google credentials
VOLUME ["/app/credentials"]

# Run the server in production mode
CMD ["npm", "run", "start:prod"]
