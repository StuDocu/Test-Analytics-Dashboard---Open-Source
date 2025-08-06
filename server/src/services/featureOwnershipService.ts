import { google } from 'googleapis';
import { logger } from '../utils/logger';

export interface FeatureOwnership {
  featureId: string;
  team: string;
}

/**
 * Service for managing feature ownership data with in-memory caching and manipulation.
 * 
 * This service implements a in-memory caching system for feature codes
 * and their team assignments. It provides high-performance access to feature ownership
 * data while maintaining data freshness and thread safety.
 * 
 * ## In-Memory Data Management
 * 
 * ### Data Structure
 * - **Primary Storage**: `Map<string, string>` where key = featureId, value = team
 * - **Cache Duration**: 30 minutes (configurable via cacheDuration)
 * - **Memory Layout**: Each feature code is stored as a key-value pair
 * 
 * ### Performance Characteristics
 * - **Lookup Time**: O(1) for feature code queries
 * - **Memory Usage**: Scales linearly with number of feature codes
 * - **Concurrent Access**: Thread-safe with polling-based synchronization
 * 
 * ### Data Flow
 * 1. **Load**: Google Sheets → Parse → Store in ownershipMap
 * 2. **Cache**: Data remains in memory for 30 minutes
 * 3. **Query**: Direct Map lookup for team assignments
 * 4. **Refresh**: Automatic reload when cache expires
 * 
 * ### Memory Optimization Features
 * - Header row detection to prevent storing metadata
 * - Data validation to filter out incomplete entries
 * - Concurrent load prevention to avoid duplicate API calls
 * - Automatic cache invalidation based on time
 * 
 * ### Thread Safety
 * - Uses `isLoading` flag to prevent race conditions
 * - Polling mechanism for waiting on concurrent loads
 * - Read-only access to cached data during queries
 * 
 * This service provides functionality to:
 * - Load feature ownership data from Google Sheets
 * - Cache data in memory for performance optimization
 * - Manipulate and query feature codes and team assignments
 * - Handle concurrent access with thread-safe operations
 */
export class FeatureOwnershipService {
  private readonly spreadsheetId: string;
  private readonly range: string;
  
  /**
   * In-memory cache for feature ownership data.
   * 
   * Structure: Map<featureId: string, team: string>
   * - Key: Feature ID (e.g., "FTR-123", "BUG-456")
   * - Value: Team name (e.g., "Frontend Team", "Backend Team")
   * 
   * This map provides O(1) lookup time for feature-to-team queries.
   * The data is loaded from Google Sheets and cached for 30 minutes.
   */
  private readonly ownershipMap: Map<string, string> = new Map();
  
  /**
   * Timestamp of the last successful data load from Google Sheets.
   * Used to determine if cached data is still fresh.
   * 
   * Value: Unix timestamp in milliseconds
   */
  private lastLoadTime: number = 0;
  
  /**
   * Cache duration in milliseconds.
   * 
   * Current setting: 30 minutes (30 * 60 * 1000 ms)
   * After this duration, the next request will trigger a fresh load from Google Sheets.
   * 
   * This prevents excessive API calls while ensuring data stays reasonably up-to-date.
   */
  private readonly cacheDuration: number = 30 * 60 * 1000;
  
  /**
   * Flag to prevent multiple simultaneous data loads.
   * 
   * When true: Another load operation is in progress
   * When false: No load operation is currently running
   * 
   * This ensures thread safety and prevents race conditions when multiple
   * requests try to load data simultaneously.
   */
  private isLoading: boolean = false;

  constructor() {
    this.spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID || '';
    this.range = process.env.GOOGLE_SPREADSHEET_RANGE || 'Features(FTR)!A:E';
    
    if (!this.spreadsheetId) {
      logger.error('GOOGLE_SPREADSHEET_ID environment variable not set');
    }
  }

  /**
   * Loads feature ownership data from Google Sheets and caches it in memory.
   * 
   * This method implements a sophisticated caching strategy:
   * 
   * 1. **Cache Check**: First checks if data is already cached and fresh (within 30 minutes)
   * 2. **Concurrent Load Prevention**: If a load is already in progress, waits for it to complete
   * 3. **Data Fetching**: Loads data from Google Sheets if cache is stale or empty
   * 4. **In-Memory Storage**: Stores the data in the ownershipMap for fast access
   * 5. **Cache Invalidation**: Updates lastLoadTime to mark when data was last refreshed
   * 
   * Memory Management:
   * - Clears the existing ownershipMap before loading new data
   * - Each feature code is stored as a key-value pair in the Map
   * - Memory usage scales linearly with the number of feature codes
   * 
   * @returns Promise<FeatureOwnership[]> Array of feature ownership mappings
   * @throws Error if Google Sheets API fails or credentials are invalid
   */
  async loadFeatureOwnershipData(): Promise<FeatureOwnership[]> {
    // Check if we have fresh cached data in memory
    if (this.isDataFresh()) {
      logger.log('Using cached feature ownership data');
      // Convert in-memory Map to array format for external consumption
      return Array.from(this.ownershipMap.entries()).map(([featureId, team]) => ({
        featureId,
        team
      }));
    }

    // Prevent multiple simultaneous loads to avoid race conditions
    if (this.isLoading) {
      logger.log('Feature ownership data is already being loaded, waiting...');
      // Wait for the current load to complete using polling
      // This ensures thread safety when multiple requests arrive simultaneously
      while (this.isLoading) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      // Return the data that was loaded by the other request
      return Array.from(this.ownershipMap.entries()).map(([featureId, team]) => ({
        featureId,
        team
      }));
    }

    // Check if we're in a test environment or if credentials are not available
    // Allow tests to override this by setting GOOGLE_SPREADSHEET_ID
    if ((process.env.NODE_ENV === 'test' && !process.env.GOOGLE_SPREADSHEET_ID) || !process.env.GOOGLE_SPREADSHEET_ID) {
      logger.log('Skipping feature ownership data load in test environment or missing spreadsheet ID');
      return [];
    }

    try {
      this.isLoading = true;
      logger.log('Loading feature ownership data from Google Sheets');
      logger.log('Current working directory:', process.cwd());
      logger.log('GOOGLE_APPLICATION_CREDENTIALS env var:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
      
      // Set up authentication using service account or API key
      const path = require('path');
      
      // Try multiple possible paths for credentials
      let credentialsPath: string;
      const possiblePaths = [
        // If GOOGLE_APPLICATION_CREDENTIALS is set, use it directly
        process.env.GOOGLE_APPLICATION_CREDENTIALS,
        // Try relative to current working directory
        path.resolve(process.cwd(), 'server', 'credentials', 'service-account-key.json'),
        // Try relative to server directory from root
        path.resolve(process.cwd(), 'credentials', 'service-account-key.json'),
        // Try relative to __dirname (for compiled JS)
        path.resolve(__dirname, '..', '..', 'credentials', 'service-account-key.json'),
        // Try relative to __dirname going up more levels (for different build outputs)
        path.resolve(__dirname, '..', '..', '..', 'server', 'credentials', 'service-account-key.json')
      ];
      
      // Find the first path that exists
      const fs = require('fs');
      credentialsPath = possiblePaths.find(p => p && fs.existsSync(p)) || 
                       path.resolve(process.cwd(), 'server', 'credentials', 'service-account-key.json');
      
      logger.log('Resolved credentials path:', credentialsPath);
      logger.log('Current working directory:', process.cwd());
      logger.log('__dirname:', __dirname);
      
      // Check if credentials file exists
      if (!fs.existsSync(credentialsPath)) {
        logger.warn(`Credentials file not found at: ${credentialsPath}`);
        logger.warn('Feature ownership data will not be available');
        return [];
      }

      // Check if the credentials file is readable
      try {
        fs.accessSync(credentialsPath, fs.constants.R_OK);
      } catch (error) {
        logger.warn(`Credentials file is not readable: ${credentialsPath}`);
        logger.warn('Feature ownership data will not be available');
        return [];
      }
      
      const auth = new google.auth.GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
        keyFile: credentialsPath
      });
      
      const authClient = await auth.getClient();
      // Fix typing issues with proper generic types
      const sheets = google.sheets({
        version: 'v4',
        auth: authClient as any // Type assertion to resolve typing issues
      });
      
      // Fetch the data from Google Sheets
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: this.range
      });
      
      const rows = response.data.values;
      
      if (!rows || rows.length === 0) {
        logger.error('No data found in Google Sheets');
        return [];
      }
      
      // Parse spreadsheet data into structured format
      const featureOwnership = this.parseRows(rows);
      
      // Update in-memory cache with new data
      // Clear existing cache to ensure data consistency
      this.ownershipMap.clear();
      
      // Store each feature code and team assignment in memory
      // This provides O(1) lookup time for subsequent queries
      featureOwnership.forEach(item => {
        this.ownershipMap.set(item.featureId, item.team);
      });

      logger.log(`Loaded ${featureOwnership.length} feature ownership mappings into memory`);
      // Update cache timestamp to mark when data was last refreshed
      this.lastLoadTime = Date.now();
      return featureOwnership;
    } catch (error) {
      logger.error('Error loading feature ownership data from Google Sheets:', error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Checks if the cached data in memory is still fresh and valid.
   * 
   * This method implements the cache freshness logic:
   * 
   * 1. **Data Presence Check**: Ensures ownershipMap contains data (size > 0)
   * 2. **Time-based Validation**: Checks if data was loaded within the cache duration (30 minutes)
   * 
   * Memory Considerations:
   * - This is a lightweight check that doesn't access external resources
   * - Returns false if cache is empty, forcing a fresh load
   * - Returns false if cache is stale, ensuring data freshness
   * 
   * @returns boolean True if cached data is fresh and valid, false otherwise
   */
  private isDataFresh(): boolean {
    return this.ownershipMap.size > 0 && 
           (Date.now() - this.lastLoadTime) < this.cacheDuration;
  }

  /**
   * Parses raw spreadsheet data into structured feature ownership objects.
   * 
   * This method transforms the raw Google Sheets data into a format suitable
   * for in-memory storage and manipulation.
   * 
   * Data Processing:
   * 1. **Header Detection**: Automatically detects and skips header rows
   * 2. **Data Extraction**: Extracts feature ID from column 0 and team from column 4
   * 3. **Data Cleaning**: Trims whitespace and converts to strings
   * 4. **Validation**: Only includes rows with both feature ID and team present
   * 
   * Memory Impact:
   * - Creates new objects for each valid row
   * - Filters out invalid or incomplete data
   * - Returns array that will be stored in ownershipMap
   * 
   * @param rows any[][] Raw data from Google Sheets API
   * @returns FeatureOwnership[] Array of parsed feature ownership objects
   */
  private parseRows(rows: any[][]): FeatureOwnership[] {
    const result: FeatureOwnership[] = [];
    
    // Skip header row if present to avoid storing header data in memory
    const startRow = this.hasHeaderRow(rows) ? 1 : 0;
    
    // Process each row and extract feature codes and team assignments
    for (let i = startRow; i < rows.length; i++) {
      const row = rows[i];
      
      // Ensure row has sufficient columns (feature ID in col 0, team in col 4)
      if (row.length >= 5) {
        const featureId = row[0];
        const team = row[4];
        
        // Only include rows with both feature ID and team data
        if (featureId && team) {
          result.push({
            featureId: String(featureId).trim(),
            team: String(team).trim()
          });
        }
      }
    }
    
    return result;
  }
  
  /**
   * Detects if the first row of data contains column headers.
   * 
   * This method uses a heuristic approach to identify header rows:
   * - Checks for common header keywords like 'featureid', 'feature', 'id', 'team', 'owner'
   * - Performs case-insensitive matching
   * - Helps prevent storing header data in the in-memory cache
   * 
   * Memory Optimization:
   * - Prevents header rows from being stored as feature codes
   * - Reduces memory usage by filtering out non-data rows
   * - Ensures clean data in the ownershipMap
   * 
   * @param rows any[][] Raw data from Google Sheets API
   * @returns boolean True if first row appears to be headers, false otherwise
   */
  private hasHeaderRow(rows: any[][]): boolean {
    // Simple heuristic: check if first row contains column headers
    if (rows.length === 0) return false;
    
    const firstRow = rows[0];
    if (firstRow.length < 2) return false;
    
    // Check if first row contains strings that might be headers
    const possibleHeaders = ['featureid', 'feature', 'id', 'team', 'owner'];
    return possibleHeaders.some(header => 
      firstRow.some(cell => 
        typeof cell === 'string' && cell.toLowerCase().includes(header)
      )
    );
  }

  /**
   * Retrieves the team assignment for a given feature code from in-memory cache.
   * 
   * This method provides fast O(1) lookup time by querying the cached ownershipMap.
   * It's the primary interface for accessing feature ownership data after it has been
   * loaded and cached in memory.
   * 
   * Performance Characteristics:
   * - O(1) time complexity using Map.get()
   * - No external API calls or database queries
   * - Returns undefined if feature code is not found in cache
   * 
   * Memory Access Pattern:
   * - Direct access to the in-memory ownershipMap
   * - No data copying or transformation
   * - Thread-safe for concurrent reads
   * 
   * Usage Example:
   * ```typescript
   * const team = featureOwnershipService.getTeamByFeatureId('FTR-123');
   * // Returns: 'Frontend Team' or undefined if not found
   * ```
   * 
   * @param featureId string The feature code to look up (e.g., 'FTR-123', 'BUG-456')
   * @returns string | undefined The team name if found, undefined otherwise
   */
  getTeamByFeatureId(featureId: string): string | undefined {
    return this.ownershipMap.get(featureId);
  }
} 