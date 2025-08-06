import React, { useMemo } from 'react';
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
import { format, parseISO } from 'date-fns';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BugsByMonthChartProps {
  bugs: BugData[];
  teamName?: string;
}

export function BugsByMonthChart({ bugs, teamName }: BugsByMonthChartProps) {
  const filteredBugs = useMemo(() => {
    return bugs.filter(bug => {
      const customFields = bug.customFields || {};
      return customFields['Bug Type'] === 'Missed Bug (Production)' ||
             customFields['Severity'] === 'Severity 2' ||
             customFields['Priority'] === 'Medium' ||
             customFields['Root Cause (for bugs)'] === 'Code - FE';
    });
  }, [bugs]);

  const bugsByMonth = useMemo(() => {
    const monthCounts = new Map<string, number>();
    
    // Count bugs per month
    filteredBugs.forEach(bug => {
      if (!bug.createdAt) return;
      
      try {
        const date = parseISO(bug.createdAt);
        if (isNaN(date.getTime())) {
          console.warn(`Invalid date format for bug ${bug.id}: ${bug.createdAt}`);
          return;
        }
        const monthKey = format(date, 'MMM yyyy');
        const count = monthCounts.get(monthKey) || 0;
        monthCounts.set(monthKey, count + 1);
      } catch (error) {
        console.error(`Error parsing date for bug ${bug.id}:`, error);
      }
    });

    // Sort months chronologically from oldest to newest
    const sortedEntries = Array.from(monthCounts.entries())
      .sort((a, b) => {
        const [monthA, yearA] = a[0].split(' ');
        const [monthB, yearB] = b[0].split(' ');
        
        const yearDiff = parseInt(yearA) - parseInt(yearB);
        if (yearDiff !== 0) return yearDiff;
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.indexOf(monthA) - months.indexOf(monthB);
      });
    
    return new Map(sortedEntries);
  }, [filteredBugs]);

  const chartData: ChartData<'bar'> = {
    labels: Array.from(bugsByMonth.keys()),
    datasets: [
      {
        label: 'Record Count',
        data: Array.from(bugsByMonth.values()),
        backgroundColor: '#007FFF',
        borderRadius: 4,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: teamName ? `${teamName} Bugs by Month` : 'Bugs by Month',
        color: '#fff',
        font: {
          size: 24,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
        ticks: {
          color: '#fff',
          stepSize: 5,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#fff',
        },
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="h-[400px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
} 