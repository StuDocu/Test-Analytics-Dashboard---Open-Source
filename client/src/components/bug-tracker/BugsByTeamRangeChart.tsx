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
  ChartOptions
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BugsByTeamRangeChartProps {
  bugs: BugData[];
  teamName?: string;
}

export function BugsByTeamRangeChart({ bugs, teamName }: BugsByTeamRangeChartProps) {
  const bugsByTeam = useMemo(() => {
    const teamCounts = new Map<string, number>();
    
    bugs.forEach(bug => {
      if (!bug.team) return;
      const team = bug.team;
      const count = teamCounts.get(team) || 0;
      teamCounts.set(team, count + 1);
    });

    // Sort by bug count (descending)
    const sortedEntries = Array.from(teamCounts.entries())
      .sort((a, b) => b[1] - a[1]);
    
    return new Map(sortedEntries);
  }, [bugs]);

  const totalBugs = Array.from(bugsByTeam.values()).reduce((sum, count) => sum + count, 0);

  const chartData = {
    labels: Array.from(bugsByTeam.keys()),
    datasets: [
      {
        label: 'Total Bugs',
        data: Array.from(bugsByTeam.values()),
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
        text: teamName ? `${teamName} Total Bugs` : 'Total Bugs by Team',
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
      <div className="flex justify-between items-center mb-4">
        <div className="text-white">
          Total Bugs: <span className="font-bold">{totalBugs}</span>
        </div>
      </div>
      <div className="h-[400px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
} 