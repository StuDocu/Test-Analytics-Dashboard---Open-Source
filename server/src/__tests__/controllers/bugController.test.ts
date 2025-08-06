import { Request, Response } from 'express';
import { BugService } from '../../services/bugService';
import { BugController } from '../../controllers/bugController';
import { AppError } from '../../utils/AppError';
import { Result } from '../../types/shortcut';

// Mock the BugService
jest.mock('../../services/bugService');

describe('Bug Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let bugController: BugController;
  let mockBugService: jest.Mocked<BugService>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Create request and response objects
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    } as unknown as Partial<Response>;
    
    // Create a mock next function
    nextFunction = jest.fn();
    
    // Setup the BugService mock
    mockBugService = {
      getAllBugs: jest.fn()
    } as unknown as jest.Mocked<BugService>;
    
    // Mock the BugService constructor
    (BugService as jest.Mock).mockImplementation(() => mockBugService);
    
    // Initialize controller
    bugController = new BugController();
  });

  describe('getBugs', () => {
    it('should return bugs when request is successful', async () => {
      // Arrange
      const mockBugs = [
        {
          id: '123',
          title: 'Bug 1',
          description: 'Bug description 1',
          status: 'Open',
          team: 'Team A',
          customFields: { 
            'Root Cause (for bugs)': 'Code - FE'
          },
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-02T00:00:00Z'
        },
        {
          id: '456',
          title: 'Bug 2',
          description: 'Bug description 2',
          status: 'Closed',
          team: 'Team B',
          customFields: {
            'Root Cause (for bugs)': 'Code - BE'
          },
          createdAt: '2023-01-03T00:00:00Z',
          updatedAt: '2023-01-04T00:00:00Z'
        }
      ];
      
      const successResult: Result<any> = {
        success: true,
        value: mockBugs
      };
      
      mockBugService.getAllBugs.mockResolvedValue(successResult);
      
      // Act
      await bugController.getBugs(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockBugService.getAllBugs).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(mockBugs);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should handle failed bug service response', async () => {
      // Arrange
      const errorResult: Result<any> = {
        success: false,
        error: new Error('Failed to fetch bugs from API')
      };
      
      mockBugService.getAllBugs.mockResolvedValue(errorResult);
      
      // Act
      await bugController.getBugs(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockBugService.getAllBugs).toHaveBeenCalledTimes(1);
      expect(nextFunction).toHaveBeenCalledWith(expect.any(AppError));
      expect(res.json).not.toHaveBeenCalled();
      
      // Check that the AppError was created correctly
      const error = nextFunction.mock.calls[0][0] as AppError;
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(500);
      expect(error.message).toContain('Failed to fetch bugs');
    });

    it('should handle unexpected errors', async () => {
      // Arrange
      const unexpectedError = new Error('Unexpected error');
      mockBugService.getAllBugs.mockRejectedValue(unexpectedError);
      
      // Act
      await bugController.getBugs(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockBugService.getAllBugs).toHaveBeenCalledTimes(1);
      expect(nextFunction).toHaveBeenCalledWith(unexpectedError);
      expect(res.json).not.toHaveBeenCalled();
    });
  });
}); 