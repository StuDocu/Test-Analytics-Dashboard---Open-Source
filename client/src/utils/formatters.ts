export const formatDuration = (duration: number): string => {
  if (duration < 1000) {
    return `${duration}ms`;
  }
  
  const seconds = duration / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds.toFixed(0)}s`;
};

export const formatDateTime = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
};

export const getStatusColor = (status: 'passed' | 'failed' | 'skipped'): string => {
    switch (status) {
        case 'passed': return 'text-green-500';
        case 'failed': return 'text-red-500';
        case 'skipped': return 'text-yellow-500';
        default: return 'text-gray-500';
    }
};

export const formatPercentage = (value: number): string => {
  return Number.isInteger(value) ? 
    `${value}%` : 
    `${value.toFixed(2)}%`;
}; 