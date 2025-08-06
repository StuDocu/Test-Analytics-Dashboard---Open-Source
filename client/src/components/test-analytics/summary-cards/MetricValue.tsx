import React from 'react';
import { LucideIcon } from 'lucide-react';
import { formatPercentage } from '../../../utils/formatters';

interface MetricValueProps {
  value: string | number;
  trend?: number;
  subtitle?: string;
  color?: string;
  icon: LucideIcon;
  iconColor: string;
}

export const MetricValue: React.FC<MetricValueProps> = ({ 
  value, 
  trend, 
  subtitle, 
  color = "text-gray-900",
  icon: Icon,
  iconColor
}) => (
  <div className="flex items-center justify-between">
    <div>
      <div data-testid="value-container" className={`text-2xl font-bold ${color}`}>
        {value}
        {trend !== undefined && (
          <span 
            data-testid="trend-indicator"
            className={`ml-2 text-sm ${
              trend > 0 ? 'text-green-500' : 
              trend < 0 ? 'text-red-500' : 
              'text-gray-500'
            }`}
          >
            {trend > 0 ? '↑' : trend < 0 ? '↓' : '='}{Math.abs(trend)}%
          </span>
        )}
      </div>
      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
    <Icon data-testid="metric-icon" className={`h-8 w-8 ${iconColor}`} />
  </div>
); 