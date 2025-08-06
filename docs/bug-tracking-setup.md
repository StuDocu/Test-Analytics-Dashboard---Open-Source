# Bug Tracking Integration Setup Guide

This guide explains how to set up bug tracking integration with Shortcut (formerly Clubhouse) for the Test Analytics Dashboard.

## Overview

The bug tracking integration allows you to:
- Fetch bug data from Shortcut
- Display bug statistics and trends
- Filter bugs by team, severity, and type
- Track bug resolution metrics
- Integrate bug data with test analytics

## Prerequisites

Before setting up bug tracking integration, ensure you have:
- A Shortcut account with API access
- Shortcut API token with appropriate permissions
- Access to Shortcut projects and workflows
- Understanding of Shortcut's data structure

## Step 1: Shortcut Account Setup

### 1.1 Create Shortcut Account

1. Go to [Shortcut](https://shortcut.com)
2. Sign up for an account or log in to existing account
3. Create a new workspace or join an existing one
4. Set up your organization structure

### 1.2 Configure Projects and Workflows

1. **Create Projects** for different teams or components
2. **Set up Workflows** for bug tracking:
   - Bug → In Progress → Ready for Review → Done
   - Or customize based on your process

3. **Configure Labels** for categorization:
   - Team labels (e.g., "Frontend", "Backend", "QA")
   - Severity labels (e.g., "Critical", "High", "Medium", "Low")
   - Bug type labels (e.g., "UI Bug", "API Bug", "Performance")

## Step 2: API Token Configuration

### 2.1 Generate API Token

1. Log in to your Shortcut account
2. Go to **Settings** → **API Tokens**
3. Click **Create Token**
4. Give it a descriptive name (e.g., "Test Analytics Integration")
5. Select appropriate permissions:
   - **Read Stories** (required)
   - **Read Epics** (optional)
   - **Read Projects** (required)
   - **Read Workflows** (required)
6. Copy the generated token (starts with `sc_pt_`)

### 2.2 Verify API Access

Test your API token:

```bash
# Test API connectivity
curl -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/projects"

# Test stories endpoint
curl -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/stories"
```

## Step 3: Environment Configuration

### 3.1 Local Development

Add these variables to your `server/.env` file:

```bash
# Shortcut Configuration
SHORTCUT_API_TOKEN=sc_pt_your_api_token_here
SHORTCUT_API_URL=https://api.app.shortcut.com
```

### 3.2 Production Deployment

For production, set these environment variables:

```yaml
env:
  - name: SHORTCUT_API_TOKEN
    valueFrom:
      secretKeyRef:
        name: test-analytics
        key: SHORTCUT_API_TOKEN
  - name: SHORTCUT_API_URL
    value: "https://api.app.shortcut.com"
```

## Step 4: Data Structure Configuration

### 4.1 Bug Data Fields

The integration expects the following data structure:

```json
{
  "id": "bug-123",
  "title": "Login page crashes on mobile devices",
  "description": "Users report that the login page crashes when accessed from mobile devices",
  "status": "In Progress",
  "team": "Frontend Team",
  "customFields": {
    "severity": "High",
    "priority": "P1",
    "environment": "Production",
    "rootCause": "Memory leak in authentication component"
  },
  "createdAt": "2024-01-10T09:00:00Z",
  "updatedAt": "2024-01-15T14:30:00Z"
}
```

### 4.2 Custom Fields Setup

Configure custom fields in Shortcut:

1. Go to **Settings** → **Custom Fields**
2. Create the following custom fields:
   - **Severity** (Dropdown): Critical, High, Medium, Low
   - **Priority** (Dropdown): P1, P2, P3, P4
   - **Environment** (Dropdown): Production, Staging, Development
   - **Root Cause** (Text): For tracking bug root causes
   - **Team** (Dropdown): Your team names

### 4.3 Labels and Tags

Set up consistent labeling:

1. **Team Labels**:
   - `team-frontend`
   - `team-backend`
   - `team-qa`
   - `team-devops`

2. **Bug Type Labels**:
   - `bug-ui`
   - `bug-api`
   - `bug-performance`
   - `bug-security`

3. **Severity Labels**:
   - `severity-critical`
   - `severity-high`
   - `severity-medium`
   - `severity-low`

## Step 5: Test the Integration

### 5.1 Verify Configuration

1. Start your application
2. Check logs for Shortcut API connection messages
3. Verify that the service can fetch bug data

### 5.2 Test API Endpoints

Test the bug tracking endpoints:

```bash
# Get all bugs
curl http://localhost:3002/api/bugs

# Check response structure
curl http://localhost:3002/api/bugs | jq '.[0]'
```

### 5.3 Check Dashboard Integration

1. Access the Bug Tracker page in the dashboard
2. Verify that bugs are displaying correctly
3. Test filtering and sorting functionality
4. Check that charts and statistics are populated

## Step 6: Data Synchronization

### 6.1 Real-time Updates

The integration fetches data on-demand. For real-time updates:

1. **Webhook Integration** (Advanced):
   - Set up Shortcut webhooks for real-time updates
   - Configure webhook endpoints in your application
   - Handle webhook events for immediate data refresh

2. **Scheduled Sync** (Recommended):
   - Set up cron jobs for periodic data refresh
   - Configure sync intervals based on your needs
   - Monitor sync performance and errors

### 6.2 Data Caching

The system implements caching for performance:

- **Cache Duration**: 5 minutes (configurable)
- **Cache Invalidation**: On API errors or data changes
- **Memory Usage**: Scales with number of bugs

## Step 7: Monitoring and Maintenance

### 7.1 API Usage Monitoring

Monitor Shortcut API usage:

```bash
# Check API rate limits
curl -I -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/stories"

# Monitor response headers for rate limit info
```

### 7.2 Error Monitoring

Monitor for common issues:

1. **API Token Expiration**: Check token validity regularly
2. **Rate Limiting**: Monitor API call frequency
3. **Data Consistency**: Verify bug data accuracy
4. **Performance**: Track API response times

### 7.3 Data Quality

Maintain data quality:

1. **Consistent Labeling**: Ensure teams use consistent labels
2. **Field Completion**: Encourage complete bug reports
3. **Status Updates**: Keep bug statuses current
4. **Data Validation**: Regular checks for data integrity

## Troubleshooting

### Common Issues

#### 1. "Invalid API Token" Error

**Problem**: API token is invalid or expired
**Solution**:
- Verify token is correct and not expired
- Check token permissions in Shortcut
- Generate a new token if needed
- Ensure token starts with `sc_pt_`

#### 2. "Rate Limit Exceeded" Error

**Problem**: Too many API calls
**Solution**:
- Implement request throttling
- Increase cache duration
- Optimize API call frequency
- Monitor rate limit headers

#### 3. "No Data Found" Error

**Problem**: No bugs returned from API
**Solution**:
- Verify projects and workflows exist
- Check API permissions
- Ensure bugs are in accessible projects
- Verify custom field configuration

#### 4. "Custom Field Missing" Error

**Problem**: Expected custom fields not found
**Solution**:
- Verify custom fields are created in Shortcut
- Check field names match configuration
- Ensure fields are applied to stories
- Update field mappings if needed

### Debug Commands

```bash
# Test API connectivity
curl -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/projects"

# Check rate limits
curl -I -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/stories"

# Test specific project
curl -H "Shortcut-Token: YOUR_API_TOKEN" \
  "https://api.app.shortcut.com/api/v3/projects/PROJECT_ID/stories"

# Check application logs
tail -f server/logs/app.log | grep "Shortcut"
```

## Advanced Configuration

### Custom Field Mapping

Configure custom field mappings in the service:

```typescript
// Example custom field mapping
const customFieldMappings = {
  severity: 'custom_field_12345',
  priority: 'custom_field_67890',
  environment: 'custom_field_11111',
  team: 'custom_field_22222'
};
```

### Filtering Configuration

Set up advanced filtering:

```typescript
// Example filter configuration
const bugFilters = {
  teams: ['Frontend Team', 'Backend Team', 'QA Team'],
  severities: ['Critical', 'High', 'Medium', 'Low'],
  statuses: ['Open', 'In Progress', 'Ready for Review', 'Done'],
  dateRange: {
    start: '2024-01-01',
    end: '2024-12-31'
  }
};
```

### Performance Optimization

1. **Pagination**: Implement pagination for large datasets
2. **Selective Fields**: Request only needed fields
3. **Caching**: Optimize cache strategies
4. **Background Sync**: Use background jobs for data refresh