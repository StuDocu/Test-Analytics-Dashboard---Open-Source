import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { TestDurationData, TestStatus, XmlTestCaseResult } from 'test-analytics-api/generated/models';
import { CustomTooltip } from '../common/CustomTooltip';
import { TestTab } from '../common/TestTabSelector';
import { Info } from 'lucide-react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface DurationDistributionChartProps {
  testDurations?: TestDurationData[] | XmlTestCaseResult[];
  testType?: TestTab;
}

interface TestDetail {
  name: string;
  duration: number;
  status: TestStatus | 'warning';
  tags?: string[];
  layer?: string;
}

const statusMap: Record<TestStatus | 'warning', string> = {
  PASSED: 'passed',
  FAILED: 'failed',
  SKIPPED: 'skipped',
  FLAKY: 'flaky',
  warning: 'warning'
};

const mapXmlStatusToChartStatus = (xmlStatus: string): TestStatus | 'warning' => {
  switch (xmlStatus.toLowerCase()) {
    case 'pass':
    case 'passed': return 'PASSED';
    case 'fail':
    case 'failed': return 'FAILED';
    case 'skip':
    case 'skipped': return 'SKIPPED';
    case 'warning': return 'warning';
    default: return 'FAILED';
  }
};

type TeamColors = {
  'team-a': string;
  'team-b': string;
  'team-c': string;
  'team-d': string;
  'team-e': string;
  default: string;
};

const teamColors: TeamColors = {
  'team-a': 'bg-blue-100 text-blue-800',
  'team-b': 'bg-pink-100 text-pink-800',
  'team-c': 'bg-indigo-100 text-indigo-800',
  'team-d': 'bg-emerald-100 text-emerald-800',
  'team-e': 'bg-orange-100 text-orange-800',
  default: 'bg-gray-100 text-gray-800'
};

const getTeamTagColor = (tag: string): string => {
  const key = tag.toLowerCase() as keyof TeamColors;
  return teamColors[key] || teamColors.default;
};

const processTestData = (testDurations: (TestDurationData | XmlTestCaseResult)[]): TestDetail[] => {
  return testDurations.map((test): TestDetail => {
    if ('duration' in test) {
      // Handle TestDurationData
      return {
        name: test.name,
        duration: test.duration,
        status: test.status,
        tags: test.tags || [],
      };
    } else {
      // Handle XmlTestCaseResult
      return {
        name: `${test.class}::${test.name}`,
        duration: test.time * 1000,
        status: mapXmlStatusToChartStatus(test.status),
        tags: [],
        layer: test.layer
      };
    }
  });
};

export const DurationDistributionChart: React.FC<DurationDistributionChartProps> = ({ 
  testDurations = [],
  testType = 'e2e'
}) => {
  const durationRanges = useMemo(() => {
    // Use different ranges for backend tests
    if (testType === 'backend') {
      return [
        { label: '0-1s', min: 0, max: 1000 },
        { label: '1-2s', min: 1000, max: 2000 },
        { label: '2-3s', min: 2000, max: 3000 },
        { label: '3-5s', min: 3000, max: 5000 },
        { label: '5-7s', min: 5000, max: 7000 },
        { label: '7-10s', min: 7000, max: 10000 },
        { label: '10s+', min: 10000, max: Infinity }
      ];
    }
    // Use different ranges for integration tests
    if (testType === 'integration') {
      return [
        { label: '0-1s', min: 0, max: 1000 },
        { label: '1-2s', min: 1000, max: 2000 },
        { label: '2-3s', min: 2000, max: 3000 },
        { label: '3-5s', min: 3000, max: 5000 },
        { label: '5-7s', min: 5000, max: 7000 },
        { label: '7-10s', min: 7000, max: 10000 },
        { label: '10s+', min: 10000, max: Infinity }
      ];
    }
    
    // Default ranges for e2e tests
    return [
      { label: '0-10s', min: 0, max: 10000 },
      { label: '10-20s', min: 10000, max: 20000 },
      { label: '20-30s', min: 20000, max: 30000 },
      { label: '30-40s', min: 30000, max: 40000 },
      { label: '40-50s', min: 40000, max: 50000 },
      { label: '50-60s', min: 50000, max: 60000 },
      { label: '1-2m', min: 60000, max: 120000 },
      { label: '2m+', min: 120000, max: Infinity }
    ];
  }, [testType]);

  const distribution = useMemo(() => {
    const dist = durationRanges.map(range => ({
      ...range,
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      flaky: 0,
      warning: 0,
      tests: [] as TestDetail[]
    }));

    const testDetails = processTestData(testDurations);

    testDetails.forEach((test) => {
      const rangeIndex = dist.findIndex(
        range => test.duration >= range.min && (range.max === Infinity || test.duration < range.max)
      );

      if (rangeIndex !== -1) {
        dist[rangeIndex].total++;
        const statusKey = test.status.toLowerCase();
        if (statusKey in dist[rangeIndex]) {
          (dist[rangeIndex] as any)[statusKey]++;
        }
        dist[rangeIndex].tests.push(test);
      }
    });

    dist.forEach(range => {
      range.tests.sort((a, b) => b.duration - a.duration);
    });

    return dist;
  }, [testDurations, durationRanges]);

  const stats = useMemo(() => {
    if (testDurations.length === 0) return { average: 0, median: 0, slowest: 0, total: 0 };
    
    // Cast the array to the union type to help TypeScript understand the type
    const tests = testDurations as Array<TestDurationData | XmlTestCaseResult>;
    
    const nonSkippedTests = tests.filter((test): test is TestDurationData | XmlTestCaseResult => {
      if ('status' in test) {
        const status = test.status;
        return status !== 'SKIPPED' && status !== 'skipped';
      }
      return true;
    });

    const durations = nonSkippedTests.map((test): number => {
      if ('duration' in test) {
        return test.duration;
      }
      return test.time * 1000;
    });

    const sortedDurations = [...durations].sort((a, b) => a - b);
    
    return {
      average: durations.reduce((sum, duration) => sum + duration, 0) / durations.length,
      median: sortedDurations[Math.floor(sortedDurations.length / 2)] || 0,
      slowest: sortedDurations[sortedDurations.length - 1] || 0,
      total: testDurations.length
    };
  }, [testDurations]);

  const chartData = useMemo(() => {
    if (!testDurations?.length) return {
      labels: [],
      datasets: []
    };
    
    return {
      labels: distribution.map(d => d.label),
      datasets: [
        {
          label: 'Passed',
          data: distribution.map(d => d.passed),
          backgroundColor: 'rgba(34, 197, 94, 0.5)',
          borderColor: 'rgb(34, 197, 94)',
          borderWidth: 1,
        },
        {
          label: 'Failed',
          data: distribution.map(d => d.failed),
          backgroundColor: 'rgba(239, 68, 68, 0.5)',
          borderColor: 'rgb(239, 68, 68)',
          borderWidth: 1,
        },
        {
          label: 'Skipped',
          data: distribution.map(d => d.skipped),
          backgroundColor: 'rgba(234, 179, 8, 0.5)',
          borderColor: 'rgb(234, 179, 8)',
          borderWidth: 1,
        },
        {
          label: 'Warning',
          data: distribution.map(d => d.warning),
          backgroundColor: 'rgba(249, 115, 22, 0.5)',
          borderColor: 'rgb(249, 115, 22)',
          borderWidth: 1,
        },
        {
          label: 'Flaky',
          data: distribution.map(d => d.flaky),
          backgroundColor: 'rgba(168, 85, 247, 0.5)',
          borderColor: 'rgb(168, 85, 247)',
          borderWidth: 1,
        },
      ],
    };
  }, [distribution]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        stacked: true,
        grid: {
          display: true,
          drawBorder: false,
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        grid: {
          display: true,
          drawBorder: false,
        },
        ticks: {
          padding: 10,
        },
      },
    },
    plugins: {
      tooltip: {
        callbacks: {
          afterTitle: (context: any) => {
            const dataIndex = context[0].dataIndex;
            const tests = distribution[dataIndex].tests;
            return '\nTests in this range:';
          },
          afterBody: (context: any) => {
            const dataIndex = context[0].dataIndex;
            const tests = distribution[dataIndex].tests;
            return tests.map(test => 
              `${test.name} (${(test.duration / 1000).toFixed(2)}s) - ${test.status}${
                test.layer ? `\n  Layer: ${test.layer}` : ''
              }${
                test.tags?.length ? `\n  Teams: ${test.tags.join(', ')}` : ''
              }`
            );
          }
        }
      },
      title: {
        display: true,
        text: 'Test Duration Distribution',
        padding: {
          top: 10,
          bottom: 30
        },
      },
      legend: {
        position: 'top' as const,
        padding: 20,
      },
    },
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <p className="text-sm text-gray-500">Average Duration</p>
            <CustomTooltip content="The mean duration of all non-skipped tests. Calculated by dividing the total duration of all tests by the number of non-skipped tests.">
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
            </CustomTooltip>
          </div>
          <p className="text-lg font-semibold">{(stats.average / 1000).toFixed(2)}s</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-center gap-1">
            <p className="text-sm text-gray-500">Median Duration</p>
            <CustomTooltip content="The middle value of all test durations when sorted from fastest to slowest. This value represents a typical test duration and is less affected by extreme outliers than the average.">
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
            </CustomTooltip>
          </div>
          <p className="text-lg font-semibold">{(stats.median / 1000).toFixed(2)}s</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-center gap-1">
            <p className="text-sm text-gray-500">Slowest Test</p>
            <CustomTooltip content="The duration of the longest-running test in the suite. This can help identify tests that might need optimization.">
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
            </CustomTooltip>
          </div>
          <p className="text-lg font-semibold">{(stats.slowest / 1000).toFixed(2)}s</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-center gap-1">
            <p className="text-sm text-gray-500">Total Tests</p>
            <CustomTooltip content="The total number of tests in the suite, including passed, failed, skipped, and tests with warnings.">
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
            </CustomTooltip>
          </div>
          <p className="text-lg font-semibold">{stats.total}</p>
        </div>
      </div>
      <div className="h-[400px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};