import React from 'react';
import { ChevronDown, ChevronUp, CheckCircle, AlertTriangle, X } from 'lucide-react';
import type { TestSuite, TestData } from 'test-analytics-api/generated/models';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../common/table';
import { formatDuration } from '../../utils/formatters';
import { 
  getProgressWidth, 
  getDurationColor, 
  isFlaky, 
  getTotalTestCount,
  getAllTags
} from '../../utils/test-analytics/pass-rate-utils';
import { SortableTableHeader } from './common/SortableTableHeader';
import { useTestTypeStates } from '../../hooks/useTestTypeState';
import useSortedSuites from '../../hooks/useSortedSuites';
import { useFilteredSuites } from '../../hooks/useFilteredSuites';
import { TestTab } from '../common/TestTabSelector';
import { TestResultsHeader } from './common/TestResultsHeader';

interface PassRateChartProps {
  testSuites: TestSuite[];
  testType?: TestTab;
  onSuiteClick?: (suiteName: string) => void;
}

export const PassRateChart: React.FC<PassRateChartProps> = ({ testSuites, testType = 'e2e', onSuiteClick }) => {
  // Use extracted hooks for state management
  const {
    expandedSuites,
    setExpandedSuites,
    selectedTags,
    setSelectedTags,
    searchQuery,
    setSearchQuery
  } = useTestTypeStates(testType);
  
  // Force stability sort when test type changes
  React.useEffect(() => {
    // Reset sort to default when test type changes
    // This will be handled by useEffect in useSortedSuites
  }, [testType]);

  const toggleSuite = (suiteName: string) => {
    const newExpanded = new Set(expandedSuites);
    if (expandedSuites.has(suiteName)) {
      newExpanded.delete(suiteName);
    } else {
      newExpanded.add(suiteName);
    }
    setExpandedSuites(newExpanded);
  };

  // Use extracted hooks for sorting
  const { sortField, sortOrder, sortedSuites, handleSort } = useSortedSuites(testSuites, isFlaky, testType);
  
  // Use extracted hook for filtering
  const filteredSuites = useFilteredSuites(
    sortedSuites, 
    selectedTags, 
    searchQuery, 
    expandedSuites, 
    setExpandedSuites
  );

  const toggleTag = (tag: string) => {
    const newTags = new Set(selectedTags);
    if (newTags.has(tag)) {
      newTags.delete(tag);
    } else {
      newTags.add(tag);
    }
    setSelectedTags(newTags);
  };

  const allTags = getAllTags(testSuites);

  return (
    <div className="space-y-4">
      <TestResultsHeader
        title="Detailed Test Results"
        testCount={getTotalTestCount(filteredSuites)}
        suiteCount={filteredSuites.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Filter by tags:</span>
            {selectedTags.size > 0 && (
              <button
                onClick={() => setSelectedTags(new Set())}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`
                  inline-flex items-center px-2 py-1 rounded-full text-xs
                  ${selectedTags.has(tag)
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {tag}
                {selectedTags.has(tag) && (
                  <X className="ml-1 h-3 w-3" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="border rounded-lg w-full">
        <div className="w-full max-h-[600px] overflow-y-auto overflow-x-hidden">
          <Table className="w-full table-fixed">
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                <TableHead className="w-[48%] pr-2">
                  <SortableTableHeader
                    field="name"
                    label="Test Suite"
                    currentSortField={sortField}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </TableHead>
                <TableHead className="text-center w-[15%] pr-0">
                  <SortableTableHeader
                    field="passRate"
                    label="Pass Rate"
                    currentSortField={sortField}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </TableHead>
                <TableHead className="text-center w-[15%] px-0">
                  <SortableTableHeader
                    field="duration"
                    label="Duration"
                    currentSortField={sortField}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </TableHead>
                <TableHead className="text-center w-[10%] px-1">
                  <SortableTableHeader
                    field="tags"
                    label="Tags"
                    currentSortField={sortField}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </TableHead>
                <TableHead className="text-center w-[12%] pr-2">
                  <SortableTableHeader
                    field="stability"
                    label="Stability"
                    currentSortField={sortField}
                    currentSortOrder={sortOrder}
                    onSort={handleSort}
                  />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuites.map((suite) => (
                <React.Fragment key={suite.name}>
                  <TableRow className="hover:bg-muted/50">
                    <TableCell className="pr-2">
                      <button 
                        onClick={() => {
                          toggleSuite(suite.name);
                          if (onSuiteClick) {
                            onSuiteClick(suite.name);
                          }
                        }}
                        className="flex items-center gap-2 w-full"
                      >
                        {expandedSuites.has(suite.name) ? 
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
                    <TableCell className="text-center pr-0">
                      <div className="flex items-center justify-center gap-1">
                        <div className="w-12 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full ${
                              suite.passRate >= 80 ? 'bg-green-500' : 
                              suite.passRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ 
                              width: getProgressWidth(suite.passRate, testType),
                              minWidth: suite.passRate > 0 && suite.passRate < 1 ? '4px' : '0'
                            }}
                          ></div>
                        </div>
                        <span className="text-sm">
                          {`${Math.round(suite.passRate)}%`}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center px-0">
                      <span className={`text-sm ${getDurationColor(suite.duration)}`}>
                        {formatDuration(suite.duration)}
                      </span>
                    </TableCell>
                    <TableCell className="px-1">
                      <div className="flex flex-wrap gap-1">
                        {Array.from(new Set((suite as any).tags || [])).map((tag: any) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs whitespace-nowrap"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-center pr-0">
                      {suite.tests.every(test => test.skipped) ? (
                        <div className="flex items-center justify-center gap-0.5">
                          <span className="text-xs text-gray-500">Skipped</span>
                        </div>
                      ) : isFlaky(suite) ? (
                        <div className="flex items-center justify-center gap-0.5">
                          <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          <span className="text-xs text-yellow-500">Flaky</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-0.5">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-xs text-green-500">Stable</span>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                  {expandedSuites.has(suite.name) && (
                    <TableRow>
                      <TableCell colSpan={5} className="p-2 bg-gray-50">
                        <div className="pl-8">
                          {suite.tests.map((test: TestData) => (
                            <div key={test.name} className="py-2 border-b last:border-0">
                              <div className="flex items-center justify-between">
                                <span className="flex-1 text-gray-700 truncate">
                                  {searchQuery && test.name.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                    <mark className="bg-yellow-200 px-1 rounded">{test.name}</mark>
                                  ) : (
                                    test.name
                                  )}
                                </span>
                                <div className="flex items-center gap-4">
                                  {test.skipped ? (
                                    <span className="text-gray-500">Skipped</span>
                                  ) : (
                                    <span className="text-green-500">
                                      {Math.round(test.passRate)}%
                                    </span>
                                  )}
                                  <span className={`w-16 text-right ${test.skipped ? 'text-gray-500' : getDurationColor(test.duration)}`}>
                                    {test.duration === 0 ? '0ms' : `${(test.duration / 1000).toFixed(1)}s`}
                                  </span>
                                  <div className="flex gap-1 min-w-[80px]">
                                    {Array.from(new Set((test as any).tags || [])).map((tag: any) => (
                                      <span
                                        key={tag}
                                        className="px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs whitespace-nowrap"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                  {test.skipped ? (
                                    <span className="text-xs text-gray-500">Skipped</span>
                                  ) : (
                                    <div className="flex items-center gap-0.5">
                                      {test.flaky ? (
                                        <>
                                          <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                          <span className="text-xs text-yellow-500">Flaky</span>
                                        </>
                                      ) : (
                                        <>
                                          <CheckCircle className="h-4 w-4 text-green-500" />
                                          <span className="text-xs text-green-500">Stable</span>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {test.flaky && test.failedReportNumbers && test.failedReportNumbers.length > 0 && (
                                <div className="mt-2 text-xs text-gray-600">
                                  <div className="flex items-start">
                                    <span className="mr-2 font-medium">Failed in reports:</span>
                                    <div className="flex flex-wrap gap-1">
                                      {test.failedReportNumbers?.map((reportNumber) => {
                                        // Generate the correct URL based on test type
                                        const reportUrl = testType === 'integration'
                                          ? `https://playwright-reports.intranet.studocu.com/studocu-frontend-integration/main/${reportNumber}/index.html`
                                          : `https://playwright-reports.intranet.studocu.com/studocu/master/${reportNumber}/index.html`;
                                        
                                        return (
                                          <a 
                                            key={reportNumber} 
                                            href={reportUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-1.5 py-0.5 bg-red-100 text-red-800 rounded-sm hover:bg-red-200 transition-colors inline-flex items-center hover:underline"
                                            title={`Open Playwright Report #${reportNumber}`}
                                          >
                                            <span>#{reportNumber}</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 ml-0.5">
                                              <path fillRule="evenodd" d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z" clipRule="evenodd" />
                                            </svg>
                                          </a>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default PassRateChart; 