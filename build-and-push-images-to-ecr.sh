#!/bin/bash
set -e

# Set variables
ECR_URL="$AWS_ACCOUNT_ID.dkr.ecr.$ECR_REGION.amazonaws.com"

# Login to ECR
aws ecr get-login-password --region "$ECR_REGION" | docker login --username AWS --password-stdin "$ECR_URL"

# Build images for amd64 platform (EKS runs on x86_64/amd64)
echo "Building client image for amd64 platform..."
docker buildx build --platform=linux/amd64 \
  -t "$ECR_URL"/"$ECR_REPOSITORY":client-"$TIMESTAMP" \
  -f client/Dockerfile \
  --push .

echo "Building server image for amd64 platform..."
docker buildx build --platform=linux/amd64 \
  -t "$ECR_URL"/"$ECR_REPOSITORY":server-"$TIMESTAMP" \
  -f server/Dockerfile \
  --push .
