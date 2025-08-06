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
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface BugsByTeamChartProps {
  bugs: BugData[];
}

export function BugsByTeamChart({ bugs }: BugsByTeamChartProps) {
  const startDate = new Date('2024-10-01');
  const endDate = new Date();

  const bugsByTeam = useMemo(() => {
    const filteredBugs = bugs.filter(bug => {
      if (!bug.createdAt) return false;
      const bugDate = new Date(bug.createdAt);
      return bugDate >= startDate && bugDate <= endDate;
    });

    const teamCounts = new Map<string, number>();
    
    filteredBugs.forEach(bug => {
      if (!bug.team) return;
      const team = bug.team;
      const count = teamCounts.get(team) || 0;
      teamCounts.set(team, count + 1);
    });

    // Convert to array, sort, and convert back to Map
    const sortedEntries = Array.from(teamCounts.entries())
      .sort((a, b) => b[1] - a[1]);
    
    return new Map<string, number>(sortedEntries);
  }, [bugs]);

  const chartData = {
    labels: Array.from(bugsByTeam.keys()),
    datasets: [
      {
        label: 'Record Count',
        data: Array.from(bugsByTeam.values()),
        backgroundColor: '#007FFF',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#fff',
        },
      },
      title: {
        display: true,
        text: 'Amount of Bugs by Team',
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

  const totalBugs = Array.from(bugsByTeam.values()).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <div className="text-white">
          Total Bugs: <span className="font-bold">{totalBugs.toString()}</span>
        </div>
        <div className="text-white text-sm">
          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
        </div>
      </div>
      <Bar data={chartData} options={options} />
    </div>
  );
} 