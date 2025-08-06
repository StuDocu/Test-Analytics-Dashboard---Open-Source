# AWS S3 Integration Setup Guide

This guide explains how to set up AWS S3 integration for storing and retrieving test reports in the Test Analytics Dashboard.

## Overview

The application integrates with AWS S3 to fetch test reports from multiple buckets:
- **Playwright Reports**: E2E test reports
- **Unit Tests**: Unit test reports  
- **Integration Tests**: Integration test reports
- **PHP XML Reports**: PHP test coverage reports

## Prerequisites

Before setting up AWS S3 integration, ensure you have:
- An AWS account with appropriate permissions
- Access to AWS S3 buckets containing test reports
- AWS CLI configured (optional, for local development)
- IAM permissions for S3 access

## Step 1: AWS S3 Bucket Setup

### 1.1 Create S3 Buckets

Create the following S3 buckets for storing test reports:

```bash
# Create buckets (replace with your preferred names)
aws s3 mb s3://playwright.reports
aws s3 mb s3://unit-tests.reports
aws s3 mb s3://integration-tests.reports
aws s3 mb s3://php-coverage.reports
```

### 1.2 Configure Bucket Permissions

Set up proper bucket policies and permissions:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "AllowTestAnalyticsAccess",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::YOUR_ACCOUNT_ID:role/YOUR_ROLE_NAME"
            },
            "Action": [
                "s3:GetObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::playwright.reports",
                "arn:aws:s3:::playwright.reports/*",
                "arn:aws:s3:::unit-tests.reports",
                "arn:aws:s3:::unit-tests.reports/*",
                "arn:aws:s3:::integration-tests.reports",
                "arn:aws:s3:::integration-tests.reports/*",
                "arn:aws:s3:::php-coverage.reports",
                "arn:aws:s3:::php-coverage.reports/*"
            ]
        }
    ]
}
```

### 1.3 Enable Versioning (Optional)

Enable versioning to track changes in test reports:

```bash
aws s3api put-bucket-versioning \
    --bucket playwright.reports \
    --versioning-configuration Status=Enabled
```

## Step 2: AWS Credentials Configuration

### 2.1 Local Development Setup

For local development, you can use AWS CLI credentials:

```bash
# Configure AWS CLI
aws configure

# Or set environment variables
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_SESSION_TOKEN=your-session-token  # If using temporary credentials
export AWS_REGION=eu-central-1
```

### 2.2 Production Setup (IAM Roles)

For production deployment, use IAM roles instead of access keys:

1. **Create IAM Role** for the application
2. **Attach S3 policies** to the role
3. **Configure pod identity** (for Kubernetes deployment)

#### Example IAM Policy

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::playwright.reports",
                "arn:aws:s3:::playwright.reports/*",
                "arn:aws:s3:::unit-tests.reports",
                "arn:aws:s3:::unit-tests.reports/*",
                "arn:aws:s3:::integration-tests.reports",
                "arn:aws:s3:::integration-tests.reports/*",
                "arn:aws:s3:::php-coverage.reports",
                "arn:aws:s3:::php-coverage.reports/*"
            ]
        }
    ]
}
```

## Step 3: Environment Configuration

### 3.1 Local Development

Add these variables to your `server/.env` file:

```bash
# AWS Configuration
AWS_REGION=eu-central-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_SESSION_TOKEN=your-session-token  # Optional, for temporary credentials
AWS_USE_IAM_ROLE=false

# S3 Bucket Names
AWS_PLAYWRIGHT_BUCKET_NAME=playwright.reports
AWS_UNIT_TESTS_BUCKET_NAME=unit-tests.reports
AWS_INTEGRATION_TESTS_BUCKET_NAME=integration-tests.reports
AWS_PHP_REPORT_BUCKET_NAME=php-coverage.reports
```

### 3.2 Production Deployment

For production, set these environment variables in your deployment configuration:

```yaml
env:
  - name: AWS_REGION
    value: "eu-central-1"
  - name: AWS_USE_IAM_ROLE
    value: "true"
  - name: AWS_PLAYWRIGHT_BUCKET_NAME
    value: "playwright.reports"
  - name: AWS_UNIT_TESTS_BUCKET_NAME
    value: "unit-tests.reports"
  - name: AWS_INTEGRATION_TESTS_BUCKET_NAME
    value: "integration-tests.reports"
  - name: AWS_PHP_REPORT_BUCKET_NAME
    value: "php-coverage.reports"
```

## Step 4: Test Report Structure

### 4.1 Playwright Reports

Expected structure in `playwright.reports` bucket:

```
playwright.reports/
├── report-20240115-120000/
│   ├── report.json
│   └── attachments/
├── report-20240115-140000/
│   ├── report.json
│   └── attachments/
└── latest/
    └── report.json
```

### 4.2 Unit Test Reports

Expected structure in `unit-tests.reports` bucket:

```
unit-tests.reports/
├── report-20240115-120000/
│   └── test-results.json
├── report-20240115-140000/
│   └── test-results.json
└── latest/
    └── test-results.json
```

### 4.3 Integration Test Reports

Expected structure in `integration-tests.reports` bucket:

```
integration-tests.reports/
├── report-20240115-120000/
│   └── integration-results.json
├── report-20240115-140000/
│   └── integration-results.json
└── latest/
    └── integration-results.json
```

### 4.4 PHP XML Reports

Expected structure in `php-coverage.reports` bucket:

```
php-coverage.reports/
├── report-20240115-120000/
│   └── coverage.xml
├── report-20240115-140000/
│   └── coverage.xml
└── latest/
    └── coverage.xml
```

## Step 5: Test the Integration

### 5.1 Verify S3 Access

Test S3 connectivity:

```bash
# List buckets
aws s3 ls

# List objects in a bucket
aws s3 ls s3://playwright.reports/

# Download a test report
aws s3 cp s3://playwright.reports/latest/report.json ./test-report.json
```

### 5.2 Test Application Integration

1. Start the application
2. Check logs for S3 connection messages
3. Access test analytics endpoints
4. Verify test data is being loaded

### 5.3 API Endpoints

Test the following endpoints:

```bash
# Get detailed test report (E2E)
curl http://localhost:3002/api/reports/detailed

# Get integration test report
curl http://localhost:3002/api/reports/integration

# Get unit test report
curl http://localhost:3002/api/unit-tests/detailed

# Get PHP XML report
curl http://localhost:3002/api/reports/php-xml
```
