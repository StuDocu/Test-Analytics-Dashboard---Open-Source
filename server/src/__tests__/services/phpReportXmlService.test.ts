import { promisify } from 'util';
import { PhpReportXmlService } from '../../services/phpReportXmlService';
import { XmlTestCaseResult } from '@api/generated/models';

// Mock modules
jest.mock('fs', () => ({
  appendFileSync: jest.fn(),
  readFile: jest.fn()
}));

jest.mock('util', () => ({
  promisify: jest.fn(() => jest.fn())
}));

// Mock logger to prevent fs errors
jest.mock('../../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    error: jest.fn(),
    clear: jest.fn()
  }
}));

// Add mock for @aws-sdk/client-s3
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({
    send: jest.fn()
  })),
  GetObjectCommand: jest.fn()
}));

describe('PhpReportXmlService', () => {
  let phpReportXmlService: PhpReportXmlService;
  let mockReadFile: jest.Mock;
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockReadFile = jest.fn();
    (promisify as unknown as jest.Mock).mockReturnValue(mockReadFile);
    
    phpReportXmlService = new PhpReportXmlService();
    // Override the file path for testing
    (phpReportXmlService as any).xmlFilePath = '/test/path/report.xml';
    
    // Mock the S3 response
    const mockS3Response = {
      Body: {
        transformToString: () => Promise.resolve(`
          <?xml version="1.0" encoding="UTF-8"?>
          <testsuites>
            <testsuite name="RootSuite" tests="3" assertions="10" errors="1" warnings="0" failures="1" skipped="1" time="1.234">
              <testsuite name="NestedSuite" tests="1" assertions="4" errors="0" warnings="0" failures="1" skipped="0" time="0.5">
                <testcase name="Test 1" class="TestClass" file="/path/to/test1.php" line="10" assertions="4" time="0.5">
                  <failure message="Failed assertion">Assertion failed</failure>
                </testcase>
              </testsuite>
              <testcase name="Test 2" class="TestClass" file="/path/to/test2.php" line="20" assertions="4" time="0.247" />
              <testcase name="Test 3" class="TestClass" file="/path/to/test3.php" line="30" assertions="2" time="0.247">
                <skipped/>
              </testcase>
            </testsuite>
          </testsuites>
        `)
      }
    };
    
    // Mock the S3 client send method
    (phpReportXmlService as any).s3Client.send.mockResolvedValue(mockS3Response);
  });
  
  it('should parse an XML report and return a structured summary', async () => {
    // Call the method
    const result = await phpReportXmlService.parseXmlReport();
    
    // Check results
    expect(result).toBeDefined();
    expect(result.totalTests).toBe(3);
    expect(result.passedTests).toBe(1); // Only one passing test (Test 2)
    expect(result.failedTests).toBe(1); // One failing test (Test 1)
    expect(result.skippedTests).toBe(1); // One skipped test (Test 3)
    expect(result.warningTests).toBe(0); // No warning tests in this case
    expect(result.errors).toBe(1);
    expect(result.warnings).toBe(0);
    expect(result.executionTime).toBeCloseTo(1.234);
    
    // Check test suites
    expect(result.testSuites).toHaveLength(1);
    expect(result.testSuites[0].name).toBe('RootSuite');
    expect(result.testSuites[0].testsuites).toHaveLength(1);
    expect(result.testSuites[0].testsuites![0].name).toBe('NestedSuite');
    
    // Check test cases
    const nestedSuite = result.testSuites[0].testsuites![0];
    expect(nestedSuite.testcases).toHaveLength(1);
    expect(nestedSuite.testcases![0].name).toBe('Test 1');
    expect(nestedSuite.testcases![0].status).toBe('failed');
    
    // Check root test cases
    const rootTestCases = result.testSuites[0].testcases ?? [];
    expect(rootTestCases).toHaveLength(2);  // Only 2 test cases at root level
    
    const testCase2 = rootTestCases.find((tc: XmlTestCaseResult) => tc.name === 'Test 2');
    expect(testCase2).toBeDefined();
    expect(testCase2?.status).toBe('passed');  // Test 2 is passed in the mock data
    
    const testCase3 = rootTestCases.find((tc: XmlTestCaseResult) => tc.name === 'Test 3');
    expect(testCase3).toBeDefined();
    expect(testCase3?.status).toBe('skipped');  // Test 3 is skipped in the mock data
  });
  
  it('should handle warning test cases properly', async () => {
    // Mock XML data with a warning test case
    const mockXmlData = `
      <?xml version="1.0" encoding="UTF-8"?>
      <testsuites>
        <testsuite name="TestSuite" tests="2" assertions="5" errors="0" warnings="1" failures="0" skipped="0" time="0.500">
          <testcase name="Test with warning" class="TestClass" file="/path/to/test.php" line="10" assertions="0" time="0.250">
            <warning type="PHPUnit\\Framework\\Warning">Warning message content</warning>
          </testcase>
          <testcase name="Normal test" class="TestClass" file="/path/to/test2.php" line="20" assertions="5" time="0.250"/>
        </testsuite>
      </testsuites>
    `;
    
    // Mock the S3 response
    const mockS3Response = {
      Body: {
        transformToString: () => Promise.resolve(mockXmlData)
      }
    };
    
    // Mock the S3 client send method
    (phpReportXmlService as any).s3Client.send.mockResolvedValue(mockS3Response);
    
    // Call the method
    const result = await phpReportXmlService.parseXmlReport();
    
    // Check results
    expect(result).toBeDefined();
    expect(result.totalTests).toBe(1);     // Count normal test
    expect(result.passedTests).toBe(1);    // Normal test
    expect(result.failedTests).toBe(0);
    expect(result.skippedTests).toBe(0);
    expect(result.warningTests).toBe(1);   // Test with warning
    expect(result.warnings).toBe(1);       // Suite-level warning
    expect(result.executionTime).toBeCloseTo(0.5);
    
    // Check test cases
    expect(result.testSuites[0].testcases).toHaveLength(2);
    
    // Check the warning test case
    const warningTestCase = result.testSuites[0].testcases![0];
    expect(warningTestCase.name).toBe('Test with warning');
    expect(warningTestCase.status).toBe('warning');
    expect(warningTestCase.warning).toBeDefined();
    expect(warningTestCase.warning!.type).toBe('PHPUnit\\Framework\\Warning');
    expect(warningTestCase.warning!.content).toBe('Warning message content');
    
    // Check the normal test case
    const normalTestCase = result.testSuites[0].testcases![1];
    expect(normalTestCase.name).toBe('Normal test');
    expect(normalTestCase.status).toBe('passed');

    // Check suites with warnings tracking
    expect(result.suitesWithWarnings).toHaveLength(1);
    expect(result.suitesWithWarnings[0].name).toBe('TestSuite');
    expect(result.suitesWithWarnings[0].warnings).toBe(1);
    expect(result.suitesWithWarnings[0].warningTestCases).toHaveLength(1);
    expect(result.suitesWithWarnings[0].warningTestCases[0].name).toBe('Test with warning');
    expect(result.suitesWithWarnings[0].warningTestCases[0].warning.type).toBe('PHPUnit\\Framework\\Warning');
    expect(result.suitesWithWarnings[0].warningTestCases[0].warning.content).toBe('Warning message content');
  });
  
  it('should handle errors when reading the file', async () => {
    // Mock S3 client to throw an error
    (phpReportXmlService as any).s3Client.send.mockRejectedValue(new Error('S3 Error'));
    
    // Expect the method to throw an error
    await expect(phpReportXmlService.parseXmlReport()).rejects.toThrow('Failed to parse XML report');
  });
  
  it('should handle invalid XML format', async () => {
    // Mock S3 response with invalid XML
    const mockS3Response = {
      Body: {
        transformToString: () => Promise.resolve('Invalid XML Content')
      }
    };
    
    // Mock the S3 client send method to return invalid XML
    (phpReportXmlService as any).s3Client.send.mockResolvedValue(mockS3Response);
    
    // Expect the method to throw an error
    await expect(phpReportXmlService.parseXmlReport()).rejects.toThrow('Failed to parse XML report');
  });

  it('should categorize tests by layer including warning test cases', async () => {
    // Mock the S3 response with test cases that match our layer categorization rules
    const mockS3Response = {
      Body: {
        transformToString: () => Promise.resolve(`
          <?xml version="1.0" encoding="UTF-8"?>
          <testsuites>
            <testsuite name="TestSuite" tests="4" assertions="10" errors="0" warnings="1" failures="1" skipped="0" time="2.5">
              <testcase name="UnitTest" class="TestClass\\UnitTest" file="/tests/App/Service/UnitTest.php" line="10" assertions="3" time="0.5" status="passed"/>
              <testcase name="ApiTest" class="TestClass\\App\\Http\\Controllers\\Api\\ApiTest" file="/tests/App/Http/Controllers/Api/EndpointTest.php" line="20" assertions="2" time="0.7" status="failed">
                <failure message="Assertion failed">Test failed</failure>
              </testcase>
              <testcase name="IntegrationTest" class="TestClass\\IntegrationTest" file="/tests/Laravel/Functional/IntegrationTest.php" line="30" assertions="4" time="0.8" status="passed"/>
              <testcase name="WarningTest" class="TestClass\\WarningTest" file="/tests/App/Service/ComponentTest.php" line="40" assertions="0" time="0.2" status="warning">
                <warning type="PHPUnit\\Framework\\Warning" message="Warning message">No tests found in class</warning>
              </testcase>
            </testsuite>
          </testsuites>
        `)
      }
    };
    
    // Mock the S3 client send method
    (phpReportXmlService as any).s3Client.send.mockResolvedValue(mockS3Response);
    
    // Call the method
    const result = await phpReportXmlService.getTestsByLayer();
    
    // Check results
    expect(result).toBeDefined();
    expect(result.unitTests).toBe(1);      // UnitTest only (WarningTest is excluded)
    expect(result.apiTests).toBe(1);       // ApiTest
    expect(result.integrationTests).toBe(1); // IntegrationTest
  });
}); 