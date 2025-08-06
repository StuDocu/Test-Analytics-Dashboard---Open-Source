# SonarQube Integration Setup Guide

This guide explains how to set up SonarQube integration for code quality metrics in the Test Analytics Dashboard.

## Overview

The SonarQube integration allows you to:
- Fetch code quality metrics from SonarQube
- Display test coverage statistics
- Track code quality trends over time
- Integrate quality metrics with test analytics
- Monitor technical debt and code smells

## Prerequisites

Before setting up SonarQube integration, ensure you have:
- A SonarQube server instance (cloud or self-hosted)
- SonarQube project configured with test coverage
- API access token with appropriate permissions
- Understanding of SonarQube metrics and quality gates

## Step 1: SonarQube Server Setup

### 1.1 SonarQube Installation

#### Option A: SonarCloud (Cloud Hosted)

1. Go to [SonarCloud](https://sonarcloud.io)
2. Sign up for an account
3. Create a new organization
4. Set up your first project

#### Option B: Self-Hosted SonarQube

1. **Docker Installation** (Recommended):
   ```bash
   docker run -d --name sonarqube \
     -p 9000:9000 \
     -e SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true \
     sonarqube:latest
   ```

2. **Manual Installation**:
   - Download SonarQube from [sonarqube.org](https://sonarqube.org)
   - Extract and configure
   - Start the server

### 1.2 Initial Configuration

1. Access SonarQube at `http://localhost:9000` (or your cloud URL)
2. Login with default credentials (`admin`/`admin`)
3. Change the default password
4. Configure your organization and projects

## Step 2: Project Configuration

### 2.1 Create SonarQube Project

1. **Create New Project** in SonarQube
2. **Choose Analysis Method**:
   - GitHub/GitLab integration (recommended)
   - Manual analysis
   - CI/CD pipeline integration

3. **Configure Project Settings**:
   - Project key (e.g., `mycompany:myproject`)
   - Project name
   - Description

### 2.2 Set Up Quality Gates

Configure quality gates for your project:

1. Go to **Quality Gates** in SonarQube
2. Create or modify quality gate with metrics:
   - **Coverage**: Minimum 80%
   - **Duplications**: Maximum 3%
   - **Maintainability**: A rating
   - **Reliability**: A rating
   - **Security**: A rating

### 2.3 Configure Test Coverage

Ensure test coverage is properly configured:

1. **Coverage Reports**: Configure your build tool to generate coverage reports
2. **Coverage Paths**: Set correct paths for coverage files
3. **Coverage Types**: Configure unit, integration, and e2e test coverage

## Step 3: API Token Configuration

### 3.1 Generate API Token

1. Log in to SonarQube
2. Go to **My Account** → **Security**
3. Generate a new token:
   - **Name**: `test-analytics-integration`
   - **Expiration**: Set appropriate expiration
4. Copy the generated token

### 3.2 Verify API Access

Test your API token:

```bash
# Test API connectivity
curl -u YOUR_TOKEN: \
  "https://your-sonarqube-url/api/projects/search"

# Test metrics endpoint
curl -u YOUR_TOKEN: \
  "https://your-sonarqube-url/api/measures/component?component=YOUR_PROJECT_KEY&metricKeys=coverage,duplicated_lines_density"
```

## Step 4: Environment Configuration

### 4.1 Local Development

Add these variables to your `server/.env` file:

```bash
# SonarQube Configuration
SONAR_URL=https://your-sonarqube-url.com
SONAR_TOKEN=your_sonarqube_token_here
SONAR_PROJECT_KEY=your-project-key
```

### 4.2 Production Deployment

For production, set these environment variables:

```yaml
env:
  - name: SONAR_URL
    value: "https://your-sonarqube-url.com"
  - name: SONAR_TOKEN
    valueFrom:
      secretKeyRef:
        name: test-analytics
        key: SONAR_TOKEN
  - name: SONAR_PROJECT_KEY
    value: "your-project-key"
```

## Step 5: Metrics Configuration

### 5.1 Required Metrics

The integration fetches the following metrics:

```json
{
  "backend": {
    "unitTests": 1250,
    "integrationTests": 180,
    "e2eTests": 45
  },
  "frontend": {
    "unitTests": 890,
    "integrationTests": 120,
    "e2eTests": 35
  }
}
```

### 5.2 Metric Keys

Configure these metric keys in SonarQube:

- `tests` - Total number of tests
- `test_success_density` - Test success rate
- `coverage` - Code coverage percentage
- `duplicated_lines_density` - Code duplication
- `maintainability_rating` - Maintainability rating
- `reliability_rating` - Reliability rating
- `security_rating` - Security rating


## Step 6: Test the Integration

### 6.1 Verify Configuration

1. Start your application
2. Check logs for SonarQube API connection messages
3. Verify that the service can fetch metrics

### 6.2 Test API Endpoints

Test the SonarQube endpoints:

```bash
# Get SonarQube metrics
curl http://localhost:3002/api/reports/sonar

# Check response structure
curl http://localhost:3002/api/reports/sonar | jq '.'
```

### 6.3 Check Dashboard Integration

1. Access the Test Analytics page in the dashboard
2. Verify that SonarQube metrics are displaying
3. Check that test pyramid data is populated
4. Test metric filtering and visualization

## Step 7: CI/CD Integration

### 7.1 Build Pipeline Configuration

Configure your CI/CD pipeline to run SonarQube analysis:

#### GitHub Actions Example

```yaml
name: SonarQube Analysis
on: [push, pull_request]

jobs:
  sonarqube:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - name: SonarQube Scan
        uses: sonarqube-quality-gate-action@master
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}
        with:
          args: >
            -Dsonar.projectKey=your-project-key
            -Dsonar.sources=src
            -Dsonar.tests=tests
            -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info
```

### 7.2 Coverage Report Generation

Configure your test runner to generate coverage reports:

#### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  collectCoverage: true,
  coverageReporters: ['lcov', 'text', 'html'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.tsx',
  ],
};
```

#### Coverage Thresholds

Set up coverage thresholds in SonarQube:

```properties
# sonar-project.properties
sonar.coverage.exclusions=**/*.test.js,**/*.spec.js,**/tests/**
sonar.test.inclusions=**/*.test.js,**/*.spec.js
sonar.coverage.minimum=80
```

## Step 8: Monitoring and Maintenance

### 8.1 General Monitoring
Set up monitoring for quality gates:

1. **Quality Gate Status**: Monitor pass/fail status
2. **Metric Trends**: Track metric changes over time
3. **Coverage Alerts**: Set up alerts for coverage drops
4. **Technical Debt**: Monitor technical debt trends

