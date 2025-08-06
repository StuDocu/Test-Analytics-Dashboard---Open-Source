import React, { useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { BugData } from '../../pages/BugTrackerPage';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BugsByRootCauseChartProps {
  bugs: BugData[];
  teamName?: string;
}

// Color palette for dynamic root causes
const colorPalette = [
  '#007FFF', // Blue
  '#00E6C3', // Teal
  '#FFA500', // Orange
  '#FF1493', // Pink
  '#9370DB', // Medium Purple
  '#32CD32', // Lime Green
  '#FF6347', // Tomato
  '#4682B4', // Steel Blue
  '#FFD700', // Gold
  '#8A2BE2', // Blue Violet
  '#20B2AA', // Light Sea Green
  '#FF4500', // Orange Red
];

// Default number of root causes to display
const DEFAULT_ROOT_CAUSES_DISPLAY = 10;

export function BugsByRootCauseChart({ bugs, teamName }: BugsByRootCauseChartProps) {
  const [showAllRootCauses, setShowAllRootCauses] = useState(false);

  const { rootCausesByTeam, uniqueRootCauses, rootCauseCounts } = useMemo(() => {
    const teamData = new Map<string, Map<string, number>>();
    const allRootCauses = new Set<string>();
    const causeCounts = new Map<string, number>();
    
    bugs.forEach(bug => {
      if (!bug.createdAt) return;
      
      const customFields = bug.customFields || {};
      const rootCause = customFields['Root Cause (for bugs)'] || 'N/A';
      const team = bug.team || 'Unknown';
      
      // Add to set of all root causes
      allRootCauses.add(rootCause);
      
      if (!teamData.has(team)) {
        teamData.set(team, new Map());
      }
      
      const teamCauses = teamData.get(team)!;
      teamCauses.set(rootCause, (teamCauses.get(rootCause) || 0) + 1);
      
      // Count total occurrences of each root cause
      causeCounts.set(rootCause, (causeCounts.get(rootCause) || 0) + 1);
    });

    // Sort teams by total bug count
    const sortedEntries = Array.from(teamData.entries()).sort((a, b) => {
      const totalA = Array.from(a[1].values()).reduce((sum: number, count: number) => sum + count, 0);
      const totalB = Array.from(b[1].values()).reduce((sum: number, count: number) => sum + count, 0);
      return totalB - totalA;
    });
    
    // Convert to array and sort by count
    const sortedRootCauses = Array.from(allRootCauses).sort((a, b) => 
      (causeCounts.get(b) || 0) - (causeCounts.get(a) || 0)
    );
    
    return { 
      rootCausesByTeam: new Map(sortedEntries),
      uniqueRootCauses: sortedRootCauses,
      rootCauseCounts: causeCounts
    };
  }, [bugs]);

  // Display top N root causes or all if toggle is on
  const displayedRootCauses = useMemo(() => {
    if (showAllRootCauses) {
      return uniqueRootCauses;
    }
    return uniqueRootCauses.slice(0, Math.min(DEFAULT_ROOT_CAUSES_DISPLAY, uniqueRootCauses.length));
  }, [uniqueRootCauses, showAllRootCauses]);

  // Prepare data for horizontal bar chart grouped by root cause
  const chartData: ChartData<'bar'> = useMemo(() => {
    // Create dataset for each team
    const datasets = Array.from(rootCausesByTeam.entries()).map(([team, causes], index) => {
      return {
        label: team,
        data: displayedRootCauses.map(rootCause => causes.get(rootCause) || 0),
        backgroundColor: colorPalette[index % colorPalette.length],
        borderRadius: 4,
      };
    });

    return {
      labels: displayedRootCauses,
      datasets,
    };
  }, [displayedRootCauses, rootCausesByTeam]);

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y', // This makes the bar chart horizontal
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'right' as const, // Position legend on the right side for better use of space
        labels: {
          color: '#fff',
          // Limit legend text length to avoid overflow
          generateLabels: (chart) => {
            const original = ChartJS.defaults.plugins.legend.labels.generateLabels!(chart);
            return original.map(label => {
              if (label.text && label.text.length > 25) {
                label.text = label.text.substring(0, 22) + '...';
              }
              return label;
            });
          }
        },
      },
      title: {
        display: true,
        text: teamName ? `${teamName} Bug Distribution by Root Cause` : 'Bug Distribution by Root Cause',
        color: '#fff',
        font: {
          size: 24,
        },
      },
      tooltip: {
        callbacks: {
          // Add count to tooltip
          label: (context) => {
            const label = context.dataset.label || '';
            const value = context.parsed.x;
            return `${label}: ${value} bugs`;
          },
          // Add percentage to tooltip
          afterLabel: (context) => {
            const team = context.dataset.label || '';
            const rootCause = context.label;
            const teamData = rootCausesByTeam.get(team);
            if (!teamData) return '';
            
            const value = teamData.get(rootCause) || 0;
            const totalForTeam = Array.from(teamData.values()).reduce((sum, count) => sum + count, 0);
            const percentage = totalForTeam > 0 ? ((value / totalForTeam) * 100).toFixed(1) : '0';
            
            return `${percentage}% of ${team} bugs`;
          },
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        stacked: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#fff',
        },
      },
      y: {
        stacked: true,
        grid: {
          display: false,
        },
        ticks: {
          color: '#fff',
          // Make sure y-axis labels don't get truncated
          callback: function(value) {
            const label = this.getLabelForValue(value as number);
            if (label && label.length > 25) {
              return label.substring(0, 22) + '...';
            }
            return label;
          }
        },
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <div></div> {/* Empty div for flex spacing */}
        <div className="flex items-center">
          <span className="text-white mr-2">
            Showing {displayedRootCauses.length} of {uniqueRootCauses.length} root causes
          </span>
          <button 
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
            onClick={() => setShowAllRootCauses(!showAllRootCauses)}
          >
            {showAllRootCauses ? 'Show Top 10' : 'Show All'}
          </button>
        </div>
      </div>
      <div className="h-[600px]"> {/* Increase height for better visibility */}
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
} 