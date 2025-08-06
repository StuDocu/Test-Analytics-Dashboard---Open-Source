import React, { useMemo } from 'react';
import { X, ChevronDown, ChevronUp, CheckCircle, AlertTriangle } from 'lucide-react';
import { XmlTestCaseResult } from 'test-analytics-api/generated/models';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../common/table';
import { formatDuration } from '../../utils/formatters';
import { TestResultsHeader } from './common/TestResultsHeader';
import { useTestTypeState } from '../../hooks/useTestTypeState';

interface TestCasesTableProps {
  testCases: XmlTestCaseResult[];
  title?: string;
}

type SortField = 'name' | 'duration' | 'status' | 'layer';
type SortOrder = 'asc' | 'desc';

export const TestCasesTable: React.FC<TestCasesTableProps> = ({ 
  testCases,
  title = 'Detailed Test Results'
}) => {
  // Use useTestTypeState to maintain separate states for each tab
  const [searchQuery, setSearchQuery] = useTestTypeState<string>('', '', 'backend');
  const [selectedLayer, setSelectedLayer] = useTestTypeState<string | null>(null, null, 'backend');
  const [sortField, setSortField] = useTestTypeState<SortField>('duration', 'duration', 'backend');
  const [sortOrder, setSortOrder] = useTestTypeState<SortOrder>('desc', 'desc', 'backend');
  const [expandedTests, setExpandedTests] = useTestTypeState<Set<string>>(new Set(), new Set(), 'backend');

  // Get unique layers for filtering
  const availableLayers = useMemo(() => {
    const layers = new Set<string>();
    testCases.forEach(test => {
      if (test.layer) {
        layers.add(test.layer);
      }
    });
    return Array.from(layers);
  }, [testCases]);

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filter and sort test cases
  const filteredAndSortedTests = useMemo(() => {
    // First filter by search query and layer
    let filtered = testCases.filter(test => {
      const nameMatch = `${test.class}::${test.name}`.toLowerCase().includes(searchQuery.toLowerCase());
      const layerMatch = !selectedLayer || test.layer === selectedLayer;
      return nameMatch && layerMatch;
    });

    // Then sort
    return filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'name':
          comparison = `${a.class}::${a.name}`.localeCompare(`${b.class}::${b.name}`);
          break;
        case 'duration':
          comparison = a.time - b.time;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'layer':
          comparison = (a.layer || '').localeCompare(b.layer || '');
          break;
        default:
          comparison = 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [testCases, searchQuery, selectedLayer, sortField, sortOrder]);

  // Get status display info
  const getStatusDisplay = (status: string) => {
    switch (status.toLowerCase()) {
      case 'passed':
        return { icon: <CheckCircle className="h-4 w-4 text-green-500" />, bgColor: 'bg-green-100 text-green-800' };
      case 'failed':
        return { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, bgColor: 'bg-red-100 text-red-800' };
      case 'skipped':
        return { icon: <AlertTriangle className="h-4 w-4 text-gray-500" />, bgColor: 'bg-yellow-100 text-yellow-800' };
      case 'warning':
        return { icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />, bgColor: 'bg-orange-100 text-orange-800' };
      default:
        return { icon: <CheckCircle className="h-4 w-4 text-gray-400" />, bgColor: 'bg-gray-100 text-gray-800' };
    }
  };

  // Toggle test details
  const toggleTest = (testId: string) => {
    const newExpanded = new Set(expandedTests);
    if (expandedTests.has(testId)) {
      newExpanded.delete(testId);
    } else {
      newExpanded.add(testId);
    }
    setExpandedTests(newExpanded);
  };

  // Group tests by class/suite
  const testSuites = useMemo(() => {
    const suites = new Map<string, XmlTestCaseResult[]>();
    
    filteredAndSortedTests.forEach(test => {
      const suiteKey = test.class;
      if (!suites.has(suiteKey)) {
        suites.set(suiteKey, []);
      }
      suites.get(suiteKey)?.push(test);
    });
    
    // Convert map to array and sort by suite name
    return Array.from(suites.entries())
      .map(([suiteName, tests]) => ({
        name: suiteName,
        tests,
        passRate: (tests.filter(t => t.status === 'passed').length / tests.length) * 100,
        duration: tests.reduce((sum, t) => sum + t.time, 0)
      }))
      .sort((a, b) => {
        // Apply the same sorting as individual tests
        let comparison = 0;
        
        switch (sortField) {
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'duration':
            comparison = a.duration - b.duration;
            break;
          case 'status':
            comparison = a.passRate - b.passRate;
            break;
          default:
            comparison = 0;
        }
        
        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [filteredAndSortedTests, sortField, sortOrder]);

  return (
    <div className="space-y-4">
      <TestResultsHeader
        title={title}
        testCount={filteredAndSortedTests.length}
        suiteCount={testSuites.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter by tags:</span>
          {selectedLayer && (
            <button
              onClick={() => setSelectedLayer(null)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {availableLayers.map(layer => (
            <button
              key={layer}
              onClick={() => setSelectedLayer(selectedLayer === layer ? null : layer)}
              className={`
                inline-flex items-center px-2 py-1 rounded-full text-xs
                ${selectedLayer === layer
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {layer}
              {selectedLayer === layer && (
                <X className="ml-1 h-3 w-3" />
              )}
            </button>
          ))}
        </div>
      </div>
      
      <div className="border rounded-lg w-full">
        <div className="w-full max-h-[600px] overflow-y-auto overflow-x-hidden">
          <Table className="w-full table-fixed">
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                <TableHead className="w-[45%]">Test Suite</TableHead>
                <TableHead className="text-center w-[15%]">Pass Rate</TableHead>
                <TableHead className="text-center w-[15%]">Duration</TableHead>
                <TableHead className="text-center w-[25%]">Layer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {testSuites.length > 0 ? (
                testSuites.map((suite) => {
                  const suiteId = suite.name;
                  const isExpanded = expandedTests.has(suiteId);
                  const mainLayer = suite.tests[0]?.layer || '';
                  
                  return (
                    <React.Fragment key={suiteId}>
                      <TableRow className="hover:bg-muted/50">
                        <TableCell>
                          <button 
                            onClick={() => toggleTest(suiteId)}
                            className="flex items-center gap-2 w-full text-left"
                          >
                            {isExpanded ? 
                              <ChevronUp className="w-4 h-4 flex-shrink-0" /> : 
                              <ChevronDown className="w-4 h-4 flex-shrink-0" />
                            }
                            <span className="truncate block">
                              {searchQuery && suite.name.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                <mark className="bg-yellow-200 px-1 rounded">{suite.name}</mark>
                              ) : (
                                suite.name
                              )}
                            </span>
                          </button>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <div className="w-12 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                              <div
                                className={`h-2.5 rounded-full ${
                                  suite.passRate >= 80 ? 'bg-green-500' : 
                                  suite.passRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ 
                                  width: `${suite.passRate}%`,
                                  minWidth: suite.passRate > 0 && suite.passRate < 1 ? '4px' : '0'
                                }}
                              ></div>
                            </div>
                            <span className="text-sm">
                              {Math.round(suite.passRate)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="text-red-500">
                            {formatDuration(suite.duration * 1000)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          {mainLayer && (
                            <span 
                              className="px-2 py-1 text-xs font-medium rounded-md bg-indigo-100 text-indigo-800"
                            >
                              {mainLayer}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                      
                      {isExpanded && (
                        <TableRow>
                          <TableCell colSpan={4} className="p-0 bg-gray-50">
                            <div className="pl-8 pr-4 py-2">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="w-[40%] py-2">Test Name</TableHead>
                                    <TableHead className="text-center w-[15%] py-2">Duration</TableHead>
                                    <TableHead className="text-center w-[15%] py-2">Status</TableHead>
                                    <TableHead className="text-center w-[30%] py-2">Details</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {suite.tests.map((test) => {
                                    const statusDisplay = getStatusDisplay(test.status);
                                    
                                    return (
                                      <TableRow key={`${test.class}-${test.name}-${test.line}`}>
                                        <TableCell className="py-2">
                                          <div className="truncate" title={test.name}>
                                            {searchQuery && test.name.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                              <mark className="bg-yellow-200 px-1 rounded">{test.name}</mark>
                                            ) : (
                                              test.name
                                            )}
                                          </div>
                                          <div className="text-xs text-gray-500 truncate" title={test.file}>
                                            {test.file}:{test.line}
                                          </div>
                                        </TableCell>
                                        <TableCell className="text-center py-2">
                                          <span className="text-red-500">
                                            {formatDuration(test.time * 1000)}
                                          </span>
                                        </TableCell>
                                        <TableCell className="text-center py-2">
                                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusDisplay.bgColor}`}>
                                            {test.status.charAt(0).toUpperCase() + test.status.slice(1)}
                                          </span>
                                        </TableCell>
                                        <TableCell className="py-2">
                                          <div className="flex flex-col gap-1">
                                            {test.layer && (
                                              <span className="text-xs">
                                                <span className="font-medium">Layer:</span> {test.layer}
                                              </span>
                                            )}
                                            <span className="text-xs">
                                              <span className="font-medium">Assertions:</span> {test.assertions}
                                            </span>
                                            
                                            {test.failure && (
                                              <div className="mt-1 text-xs text-red-600">
                                                <div className="font-medium">Failure:</div>
                                                <div className="whitespace-pre-wrap bg-red-50 p-2 rounded mt-1 max-h-24 overflow-y-auto">
                                                  {test.failure.message && <div className="font-medium">{test.failure.message}</div>}
                                                  {test.failure.content && <div className="mt-1">{test.failure.content}</div>}
                                                </div>
                                              </div>
                                            )}
                                            
                                            {test.warning && (
                                              <div className="mt-1 text-xs text-yellow-600">
                                                <div className="font-medium">Warning:</div>
                                                <div className="whitespace-pre-wrap bg-yellow-50 p-2 rounded mt-1 max-h-24 overflow-y-auto">
                                                  {test.warning.type && <div><span className="font-medium">Type:</span> {test.warning.type}</div>}
                                                  {test.warning.message && <div><span className="font-medium">Message:</span> {test.warning.message}</div>}
                                                  {test.warning.content && <div className="mt-1">{test.warning.content}</div>}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-gray-500">
                    No test cases match your search criteria
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}; 