import React, { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';
import { groupBy } from 'lodash';
import { BugFilters } from '../components/bug-tracker/BugFilters';
import { BugsByMonthChart } from '../components/bug-tracker/BugsByMonthChart';
import { BugsByRootCauseChart } from '../components/bug-tracker/BugsByRootCauseChart';
import { BugsByTeamRangeChart } from '../components/bug-tracker/BugsByTeamRangeChart';
import { useGetBugsData } from '../hooks';
import { createApiError } from '../utils/apiUtils';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorDisplay } from '../components/common/ErrorDisplay';
import type { BugData } from 'test-analytics-api';

export type { BugData };  // Export the type

// Utility function to safely parse dates
const parseDate = (dateString: string | undefined): Date | null => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
};

// Utility function to format dates safely
const formatDateSafe = (dateString: string | undefined, formatString: string): string => {
  const date = parseDate(dateString);
  return date ? format(date, formatString) : 'Unknown';
};

export const BugTracker: React.FC = () => {
  const { data: rawBugs = [], isLoading, error } = useGetBugsData();
  const [selectedTeam, setSelectedTeam] = useState('All Teams');
  const [selectedSeverity, setSelectedSeverity] = useState('All Severities');
  const [selectedBugType, setSelectedBugType] = useState('All Types');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
    end: new Date()
  });

  // Transform the API response to match the expected format
  const bugs = useMemo(() => {
    return rawBugs
      .filter(bug => {
        // Filter out bugs without required dates silently
        return bug.createdAt && !isNaN(new Date(bug.createdAt).getTime());
      })
      .map((bug: any) => ({
        id: bug.id,
        title: bug.name || '',
        description: '',
        status: bug.status || '',
        team: bug.team || 'Unknown',
        customFields: bug.customFields || {},
        createdAt: bug.createdAt,
        updatedAt: bug.updatedAt
      })) as BugData[];
  }, [rawBugs]);


  // Get unique teams from bugs
  const teams = useMemo(() => {
    const uniqueTeams = new Set(bugs.map((bug) => bug.team));
    return ['All Teams', ...Array.from(uniqueTeams)].sort() as string[];
  }, [bugs]);

  // Get unique severity and bug type options from bugs
  const { severityOptions, bugTypeOptions } = useMemo(() => {
    const severities = new Set<string>();
    const bugTypes = new Set<string>();

    bugs.forEach((bug) => {
      const severity = bug.customFields?.['Severity'];
      const bugType = bug.customFields?.['Bug Type'];
      if (typeof severity === 'string') severities.add(severity);
      if (typeof bugType === 'string') bugTypes.add(bugType);
    });

    return {
      severityOptions: ['All Severities', ...Array.from(severities)] as string[],
      bugTypeOptions: ['All Types', ...Array.from(bugTypes)] as string[]
    };
  }, [bugs]);

  // Filter bugs based on all criteria
  const filteredBugs = useMemo(() => {
    const filtered = bugs.filter((bug) => {
      const matchesTeam = selectedTeam === 'All Teams' || bug.team === selectedTeam;
      const matchesSeverity = selectedSeverity === 'All Severities' || 
                             bug.customFields?.['Severity'] === selectedSeverity;
      const matchesBugType = selectedBugType === 'All Types' || 
                            bug.customFields?.['Bug Type'] === selectedBugType;
      
      // Check if bug.createdAt is a valid date string
      if (!bug.createdAt) {
        return false;
      }
      
      const bugDate = new Date(bug.createdAt);
      
      // Check if the date is valid
      if (isNaN(bugDate.getTime())) {
        return false;
      }
      
      const matchesDateRange = bugDate >= dateRange.start && bugDate <= dateRange.end;

      return matchesTeam && matchesSeverity && matchesBugType && matchesDateRange;
    });
    
    return filtered;
  }, [bugs, selectedTeam, selectedSeverity, selectedBugType, dateRange]);

  // Group bugs by month
  const bugsByMonth = useMemo(() => {
    // Only include bugs with valid createdAt dates
    const bugsWithValidDates = filteredBugs.filter(bug => parseDate(bug.createdAt) !== null);
    
    // Now we can safely use createdAt without worrying about undefined
    const grouped = groupBy(bugsWithValidDates, (bug) => 
      formatDateSafe(bug.createdAt, 'yyyy-MM')
    );
    
    return grouped;
  }, [filteredBugs]);

  // Calculate DDP for each month
  const monthlyData = useMemo(() => {
    const data = Object.entries(bugsByMonth).map(([month, bugs]) => {
      const total = bugs.length;
      const completed = bugs.filter((bug) => bug.status === 'completed').length;
      const ddp = total > 0 ? (completed / total) * 100 : 0;
      
      // Use parse date to safely create a date from the month string
      const monthDate = new Date(month);
      const formattedMonth = isNaN(monthDate.getTime()) 
        ? 'Unknown' 
        : format(monthDate, 'MMM yyyy');
      
      return {
        month: formattedMonth,
        total,
        completed,
        ddp
      };
    });
    return data;
  }, [bugsByMonth]);

  const resetFilters = () => {
    setSelectedTeam('All Teams');
    setSelectedSeverity('All Severities');
    setSelectedBugType('All Types');
    setDateRange({
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      end: new Date()
    });
  };

  // Set a wider date range for initial load if no bugs in last 30 days
  useEffect(() => {
    if (bugs && bugs.length > 0 && filteredBugs.length === 0) {
      
      // Find earliest and latest bug dates
      let earliestDate = new Date();
      let latestDate = new Date(0);
      
      bugs.forEach((bug: BugData) => {
        const date = parseDate(bug.createdAt);
        if (date) {
          if (date < earliestDate) earliestDate = date;
          if (date > latestDate) latestDate = date;
        }
      });
      
      // Add buffer days
      earliestDate.setDate(earliestDate.getDate() - 1);
      latestDate.setDate(latestDate.getDate() + 1);
      
      setDateRange({
        start: earliestDate,
        end: latestDate
      });
    }
  }, [bugs, filteredBugs]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorDisplay error={createApiError(error)} title="Bug Tracker Error" />;
  }

  return (
    <div className="space-y-6">
      <BugFilters
        teams={teams}
        severityOptions={severityOptions}
        bugTypeOptions={bugTypeOptions}
        selectedTeam={selectedTeam}
        selectedSeverity={selectedSeverity}
        selectedBugType={selectedBugType}
        dateRange={dateRange}
        onTeamChange={setSelectedTeam}
        onSeverityChange={setSelectedSeverity}
        onBugTypeChange={setSelectedBugType}
        onDateRangeChange={setDateRange}
        onResetFilters={resetFilters}
      />

      {filteredBugs.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md text-center">
          <p className="text-gray-500 dark:text-gray-400">No bugs found matching the current filters.</p>
          <button 
            onClick={resetFilters}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <BugsByMonthChart 
            bugs={filteredBugs} 
            teamName={selectedTeam !== 'All Teams' ? selectedTeam : undefined} 
          />
          
          <BugsByRootCauseChart 
            bugs={filteredBugs}
            teamName={selectedTeam !== 'All Teams' ? selectedTeam : undefined}
          />

          <BugsByTeamRangeChart 
            bugs={filteredBugs}
            teamName={selectedTeam !== 'All Teams' ? selectedTeam : undefined}
          />
        </>
      )}
    </div>
  );
}; 