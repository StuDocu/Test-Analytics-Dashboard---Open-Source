
import { BugService } from '../../services/bugService';
import { Result } from '../../types/shortcut';

// Store original fetch
const originalFetch = global.fetch;

// Create mock for fetch
const mockFetch = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  
  // @ts-ignore - TypeScript doesn't like this assignment but it works at runtime
  global.fetch = mockFetch;
  
  mockFetch.mockImplementation(() => 
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve([])
    })
  );
});

afterAll(() => {
  global.fetch = originalFetch;
});

describe('BugService', () => {
  let bugService: BugService;
  
  beforeEach(() => {
    // Mock environment variables
    process.env.SHORTCUT_API_TOKEN = 'fake-token';
    
    // Initialize service
    bugService = new BugService();
    
    // @ts-ignore - Ignore TypeScript errors for the mock implementation
    mockFetch.mockImplementation((url) => {
      // @ts-ignore - Ignore TypeScript errors for the unknown url type
      const urlString = url.toString();
      
      if (urlString.includes('/search/stories')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            data: [
              { 
                id: '123', 
                name: 'Bug 1', 
                description: 'Description 1',
                group_id: 'group1',
                custom_fields: [],
                labels: []
              }
            ],
            next: null
          })
        });
      } else if (urlString.includes('/groups')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { id: 'group1', name: 'Team A' }
          ])
        });
      } else if (urlString.includes('/custom-fields')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { 
              id: '123', 
              name: 'Root Cause (for bugs)',
              values: [{ id: 'v1', value: 'Code - FE' }]
            }
          ])
        });
      }
      
      return Promise.resolve({ ok: false });
    });
  });
  
  afterEach(() => {
    delete process.env.SHORTCUT_API_TOKEN;
  });

  describe('getAllBugs', () => {
    it('should fetch bugs successfully', async () => {
      const result = await bugService.getAllBugs();
      expect(result.success).toBe(true);
      expect(Array.isArray(result.value)).toBe(true);
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it('should handle API failures', async () => {
      // @ts-ignore - Ignore TypeScript errors for the mock implementation
      mockFetch.mockImplementationOnce(() => 
        Promise.reject(new Error('API Error'))
      );

      const result = await bugService.getAllBugs();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect((result as Result<unknown>).error?.message).toContain('Failed to fetch data from Shortcut');
    });

    it('should handle non-ok responses', async () => {
      // @ts-ignore - Ignore TypeScript errors for the mock implementation
      mockFetch.mockImplementationOnce(() => 
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          json: () => Promise.resolve({ error: 'Internal Server Error' })
        })
      );

      const result = await bugService.getAllBugs();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect((result as Result<unknown>).error?.message).toContain('Failed to fetch data from Shortcut');
    });
  });
}); 