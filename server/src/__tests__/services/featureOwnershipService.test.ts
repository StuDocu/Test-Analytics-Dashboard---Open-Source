
import { FeatureOwnershipService } from '../../services/featureOwnershipService';

// Mock the entire googleapis module
jest.mock('googleapis', () => {
  return {
    google: {
      auth: {
        GoogleAuth: jest.fn().mockImplementation(() => ({
          getClient: jest.fn().mockResolvedValue({})
        }))
      },
      sheets: jest.fn().mockReturnValue({
        spreadsheets: {
          values: {
            get: jest.fn()
          }
        }
      })
    }
  };
});

// Mock the logger
jest.mock('../../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    error: jest.fn()
  }
}));

// Mock the file system
jest.mock('fs', () => ({
  existsSync: jest.fn(() => true),
  accessSync: jest.fn(() => true),
  constants: {
    R_OK: 4
  }
}));

describe('FeatureOwnershipService', () => {
  let featureOwnershipService: FeatureOwnershipService;
  let mockGoogleSheets: any;
  let mockGet: jest.Mock;
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Set up the mocks
    mockGoogleSheets = require('googleapis').google.sheets();
    mockGet = mockGoogleSheets.spreadsheets.values.get;
    
    // Set default mock response - need 5 columns since the service looks for team in column 4 (index 4)
    mockGet.mockResolvedValue({
      data: {
        values: [
          ['featureId', 'col2', 'col3', 'col4', 'team'],
          ['feature-1', '', '', '', 'Team A'],
          ['feature-2', '', '', '', 'Team B'],
          ['feature-3', '', '', '', 'Team A']
        ]
      }
    });
    
    // Create service instance with mocked environment
    process.env.GOOGLE_SPREADSHEET_ID = 'test-spreadsheet-id';
    process.env.GOOGLE_SPREADSHEET_RANGE = 'Features(FTR)!A:E';
    process.env.GOOGLE_APPLICATION_CREDENTIALS = 'test-credentials.json';
    
    featureOwnershipService = new FeatureOwnershipService();
  });
  
  afterEach(() => {
    delete process.env.GOOGLE_SPREADSHEET_ID;
    delete process.env.GOOGLE_SPREADSHEET_RANGE;
    delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
  });

  describe('loadFeatureOwnershipData', () => {
    it('should load and parse feature ownership data from Google Sheets', async () => {
      // Act
      const result = await featureOwnershipService.loadFeatureOwnershipData();
      
      // Assert
      expect(mockGet).toHaveBeenCalledWith({
        spreadsheetId: 'test-spreadsheet-id',
        range: 'Features(FTR)!A:E'
      });
      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({ featureId: 'feature-1', team: 'Team A' });
      expect(result[1]).toEqual({ featureId: 'feature-2', team: 'Team B' });
      expect(result[2]).toEqual({ featureId: 'feature-3', team: 'Team A' });
    });

    it('should handle empty data', async () => {
      // Arrange
      mockGet.mockResolvedValueOnce({
        data: { values: [] }
      });
      
      // Act
      const result = await featureOwnershipService.loadFeatureOwnershipData();
      
      // Assert
      expect(result).toHaveLength(0);
    });

    it('should handle errors gracefully', async () => {
      // Arrange
      mockGet.mockRejectedValueOnce(new Error('Google Sheets API Error'));
      
      // Act & Assert
      await expect(featureOwnershipService.loadFeatureOwnershipData()).rejects.toThrow();
    });
  });

  describe('getTeamByFeatureId', () => {
    it('should return the team for a given feature ID', async () => {
      // Arrange
      await featureOwnershipService.loadFeatureOwnershipData();
      
      // Act & Assert
      expect(featureOwnershipService.getTeamByFeatureId('feature-1')).toBe('Team A');
      expect(featureOwnershipService.getTeamByFeatureId('feature-2')).toBe('Team B');
      expect(featureOwnershipService.getTeamByFeatureId('non-existent')).toBeUndefined();
    });
  });
}); 