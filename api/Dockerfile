FROM node:23-slim
WORKDIR /api
COPY api/package.json ./
RUN npm install

# Copy root tsconfig.json first to support the api/tsconfig.json which extends it
COPY tsconfig.json /tsconfig.json

# Copy source code
COPY api/ ./

# Generate types or other files
RUN npm run generate
RUN npm run build
