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
# Run model generation and build
RUN npm run generate && npm run build

# Stage 2: Build the client using the generated models
FROM node:23-slim AS client-builder
WORKDIR /client
# Copy client package.json and install dependencies
COPY client/package*.json ./
RUN npm install

# Copy client source code
COPY client/ ./

# Copy API directory for generating models
COPY --from=api-builder /api /api

# Setup the directory structure and prepare exports
COPY api/scripts/fix-docker-exports.sh /fix-docker-exports.sh
RUN chmod +x /fix-docker-exports.sh && /fix-docker-exports.sh

# Create a .env.production file for the build
RUN echo "REACT_APP_API_URL=https://testing-analytics.intranet.studocu.com/api" > ./.env.production

# List the directory structure to debug
RUN echo "Listing structure of test-analytics-api directory:" && \
    ls -la ./src/test-analytics-api && \
    echo "Listing models directory:" && \
    ls -la ./src/test-analytics-api/generated/models

# Build the client
RUN npm run build

# Stage 3: Create the nginx container to serve the client
FROM nginx:alpine
COPY --from=client-builder /client/build /usr/share/nginx/html
RUN rm -rf /etc/nginx/conf.d/default.conf
COPY client/default-nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
