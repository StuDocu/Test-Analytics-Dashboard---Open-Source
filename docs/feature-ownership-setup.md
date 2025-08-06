# Feature Ownership Setup Guide

This guide walks you through setting up the feature ownership mapping system that links test cases to teams and feature codes using Google Sheets.

## Overview

Feature ownership mapping solves the problem of **tracking who owns what** when teams and features constantly change.

### The Problem

- **Teams reorganize** - merges, splits, renames
- **Features move** between teams as priorities shift  
- **Test failures go unaddressed** - no one knows who's responsible
- **Manual tracking** is error-prone and time-consuming

### The Solution

- **Single source of truth** - Google Sheets for ownership data
- **Real-time updates** - changes reflect immediately
- **Clear accountability** - instantly know who owns what
- **No code changes** - update ownership in spreadsheet only

### Key Benefits

- **Know who's responsible** - instantly identify team for test failures
- **Handle team changes** - update ownership without touching code
- **Track feature codes** - maintain consistent feature identification
- **Analyze by team** - get insights into team-specific test quality
- **Team-specific metrics** - track performance only for tests your team owns

### How It Works

The system links test code to team ownership through feature codes:

1. **Tests include feature codes** - **Unit tests, integration tests, and backend tests use tags like `@FTR-123`, `@BUG-456`**
2. **Spreadsheet maps codes to teams** - Each feature code in the spreadsheet is assigned to a team
3. **Automatic linking** - The system matches test feature codes to spreadsheet entries
4. **Team-specific analytics** - Get performance data only for tests your team owns

**Example:**
```javascript
// Unit test with feature code
describe('User Authentication @FTR-123', () => {
  test('should login successfully', () => {
    // test code
  });
});

// Integration test with same feature code  
describe('API Authentication @FTR-123', () => {
  test('should validate token', () => {
    // test code
  });
});
```

If `@FTR-123` is assigned to "Frontend Team" in the spreadsheet, both tests will be tracked under that team's performance metrics.

### Team Quality Overview

The feature ownership system provides comprehensive quality tracking across all test types:

**Test Types Supported:**
- **Unit Tests**
- **Integration Tests**  
- **Backend Tests**
- **E2E Tests**

**Supported Report Formats:**
- **Jest Reports**
- **PHP XML Reports**
- **Playwright Reports**

**Team Benefits:**
- **Complete visibility** - See quality metrics for all test types your team owns
- **Cross-test analysis** - Compare performance across unit, integration, backend, and E2E tests
- **Quality trends** - Track how your team's test quality changes over time
- **Focused metrics** - Get insights only for tests your team is responsible for

**Example Team Dashboard:**
```
Frontend Team Quality Overview:
├── Unit Tests: 95% pass rate (150 tests)
├── Integration Tests: 88% pass rate (45 tests)  
├── E2E Tests: 92% pass rate (25 tests)
└── Overall Team Quality: 92.5%
```

Simply tag your tests with feature codes, and the system automatically provides this team-specific quality overview.

## Prerequisites

Before setting up feature ownership mapping, ensure you have:
- A Google account with access to Google Sheets
- A Google Cloud project (for service account creation)
- Access to the Google Cloud Console
- The ability to create and manage service accounts

## Step 1: Create Google Spreadsheet

### 1.1 Create the Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it something like "Feature Ownership Mapping"

### 1.2 Set Up the Data Structure

Create a spreadsheet with the following structure:

| Feature Code | Team | Description | Status | Last Updated |
|--------------|------|-------------|--------|--------------|
| FTR-123      | Frontend Team | User authentication feature | Active | 2024-01-15 |
| FTR-456      | Backend Team | API endpoint for user data | Active | 2024-01-15 |
| BUG-789      | QA Team | Bug tracking system | Active | 2024-01-15 |

**Required Columns:**
- **Feature Code** (Column A): The feature identifier (e.g., `FTR-123`, `BUG-456`)
- **Team** (Column B): The team responsible for the feature
- **Description** (Column C): Brief description of the feature (optional)
- **Status** (Column D): Feature status (optional)
- **Last Updated** (Column E): Last update timestamp (optional)

### 1.3 Get Spreadsheet ID

1. Open your spreadsheet
2. Copy the URL from the address bar
3. Extract the spreadsheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
   ```
4. Note down the spreadsheet ID for later use

## Step 2: Set Up Google Cloud Project

### 2.1 Create or Select Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Note down the project ID

### 2.2 Enable Google Sheets API

1. In the Google Cloud Console, go to **APIs & Services** > **Library**
2. Search for "Google Sheets API"
3. Click on "Google Sheets API"
4. Click **Enable**

### 2.3 Create Service Account

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **Service Account**
3. Fill in the service account details:
   - **Name**: `test-analytics-feature-ownership`
   - **Description**: `Service account for feature ownership mapping`
4. Click **Create and Continue**

### 2.4 Grant Permissions

1. For **Role**, select **Basic** > **Editor** (or create a custom role with only Sheets API access)
2. Click **Continue**
3. Click **Done**

### 2.5 Create and Download Key

1. Click on the created service account
2. Go to the **Keys** tab
3. Click **Add Key** > **Create New Key**
4. Select **JSON** format
5. Click **Create**
6. The JSON file will download automatically - save it securely

## Step 3: Configure Spreadsheet Permissions

### 3.1 Share Spreadsheet with Service Account

1. Open your Google Spreadsheet
2. Click **Share** (top right)
3. Add the service account email (found in the JSON file under `client_email`)
4. Grant **Viewer** permissions
5. Click **Send** (no need to send notification)

### 3.2 Verify Permissions

1. Try accessing the spreadsheet with the service account
2. Ensure the service account can read the data
3. Test with a simple API call if needed

## Step 4: Configure Environment Variables

### 4.1 Local Development

Add these variables to your `server/.env` file:

```bash
# Google Sheets Configuration
GOOGLE_SPREADSHEET_ID=your_spreadsheet_id_here
GOOGLE_SPREADSHEET_RANGE=Features(FTR)!A:E
GOOGLE_APPLICATION_CREDENTIALS=./credentials/service-account-key.json
```

### 4.2 Production Deployment

For production deployment, you need to:

1. **Store the service account JSON** in your secrets management system
2. **Set environment variables** in your deployment configuration
3. **Mount the credentials** in your container

#### Example Kubernetes Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: test-analytics
type: Opaque
data:
  GOOGLE_APPLICATION_CREDENTIALS: <base64-encoded-json-content>
```

#### Example Environment Variables

```yaml
env:
  - name: GOOGLE_SPREADSHEET_ID
    value: "your_spreadsheet_id_here"
  - name: GOOGLE_SPREADSHEET_RANGE
    value: "Features(FTR)!A:E"
  - name: GOOGLE_APPLICATION_CREDENTIALS
    value: "/app/credentials/service-account-key.json"
```

## Step 5: Test the Setup

### 5.1 Verify Configuration

1. Start your application
2. Check the logs for any Google Sheets API errors
3. Verify that the service can read from the spreadsheet

### 5.2 Test API Endpoints

Test the feature ownership endpoints:

```bash
# Get all feature ownership mappings
curl http://localhost:3002/api/unit-tests/feature-ownership

# Get team for specific feature code
curl http://localhost:3002/api/unit-tests/feature-ownership/FTR-123
```

### 5.3 Check Unit Test Reports

1. Access the unit test reports in the dashboard
2. Verify that tests are showing team assignments
3. Check that feature codes are being mapped correctly

## Step 6: Maintain the Data

### 6.1 Handling Team Changes

The feature ownership system is designed to handle the reality of constant team changes:

#### Team Reorganizations
- **Team Merges**: Update team names in the spreadsheet, all existing features automatically reflect the new team
- **Team Splits**: Reassign features to new teams, historical data is preserved
- **Team Renames**: Simply update the team name, no code changes required

#### Feature Ownership Changes
- **Feature Transfers**: Move features between teams by updating the spreadsheet
- **New Features**: Add new features with team assignments
- **Deprecated Features**: Mark features as inactive without breaking the system

#### Real-world Scenarios
```bash
# Scenario 1: Team A and Team B merge into Team C
# Solution: Update all Team A and Team B entries to Team C in the spreadsheet

# Scenario 2: Feature X moves from Frontend Team to Backend Team
# Solution: Change the team assignment for Feature X in the spreadsheet

# Scenario 3: New team "DevOps Team" is created
# Solution: Add new team to the spreadsheet and assign relevant features
```

### 6.2 Regular Updates

- Update the spreadsheet when new features are added
- Remove or mark inactive features as needed
- Keep team assignments current
- **Track ownership changes over time** - Maintain historical data for analysis

### 6.3 Data Validation

The system automatically:
- Detects and skips header rows
- Validates data completeness
- Handles missing or malformed entries
- Caches data for 30 minutes

## Troubleshooting

### Common Issues

#### 1. "Credentials file not found" Error

**Problem**: The service account JSON file is not accessible
**Solution**: 
- Verify the file path in `GOOGLE_APPLICATION_CREDENTIALS`
- Ensure the file has proper read permissions
- Check that the file exists in the specified location

#### 2. "Permission denied" Error

**Problem**: Service account cannot access the spreadsheet
**Solution**:
- Verify the service account email has access to the spreadsheet
- Check that the spreadsheet is shared with the service account
- Ensure the service account has at least Viewer permissions

#### 3. "No data found" Error

**Problem**: Spreadsheet is empty or range is incorrect
**Solution**:
- Verify the spreadsheet contains data
- Check the `GOOGLE_SPREADSHEET_RANGE` configuration
- Ensure the range includes the correct columns

#### 4. "Invalid spreadsheet ID" Error

**Problem**: The spreadsheet ID is incorrect
**Solution**:
- Double-check the spreadsheet ID from the URL
- Ensure there are no extra characters or spaces
- Verify the spreadsheet exists and is accessible

### Debug Commands

```bash
# Check if credentials file exists
ls -la /path/to/service-account-key.json

# Test Google Sheets API access
curl -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  "https://sheets.googleapis.com/v4/spreadsheets/YOUR_SPREADSHEET_ID"

# Check application logs
tail -f server/logs/app.log | grep "feature ownership"
```

## Custom Configuration

### Custom Range Format

You can customize the spreadsheet range:

```bash
# Specific sheet and range
GOOGLE_SPREADSHEET_RANGE=Sheet1!A1:E100

```

### Cache Configuration

The system caches data for 30 minutes by default. To modify this:

1. Edit the `cacheDuration` in `FeatureOwnershipService`
2. Restart the application
3. Monitor memory usage with different cache durations

### Error Handling

The system includes robust error handling:
- Graceful fallback when Google Sheets is unavailable
- Automatic retry logic for transient failures
- Detailed logging for debugging
- Cache invalidation on errors


