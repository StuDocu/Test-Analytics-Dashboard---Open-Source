#!/bin/bash

# Read AWS credentials from ~/.aws/credentials
aws_credentials=$(cat ~/.aws/credentials)

# Extract AWS credentials and escape special characters
aws_access_key_id=$(echo "$aws_credentials" | grep "aws_access_key_id" | cut -d'=' -f2 | tr -d ' ' | sed 's/[\/&]/\\&/g')
aws_secret_access_key=$(echo "$aws_credentials" | grep "aws_secret_access_key" | cut -d'=' -f2 | tr -d ' ' | sed 's/[\/&]/\\&/g')
aws_session_token=$(echo "$aws_credentials" | grep "aws_session_token" | cut -d'=' -f2 | tr -d ' ' | sed 's/[\/&]/\\&/g')

# Check if .env file exists and update AWS tokens directly
if [ -f ".env" ]; then
    sed -i '' \
        -e "s|AWS_ACCESS_KEY_ID=.*|AWS_ACCESS_KEY_ID=$aws_access_key_id|" \
        -e "s|AWS_SECRET_ACCESS_KEY=.*|AWS_SECRET_ACCESS_KEY=$aws_secret_access_key|" \
        -e "s|AWS_SESSION_TOKEN=.*|AWS_SESSION_TOKEN=$aws_session_token|" \
        .env
    
    echo "✅ AWS tokens updated successfully in .env file"
else
    echo "❌ Error: .env file not found in current directory"
    exit 1
fi