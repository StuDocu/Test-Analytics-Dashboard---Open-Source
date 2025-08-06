import React from 'react';
import { CustomTooltip } from '../../common/CustomTooltip';
import { Info } from 'lucide-react';

interface MetricHeaderProps {
  title: string;
  tooltip: string;
}

export const MetricHeader: React.FC<MetricHeaderProps> = ({ title, tooltip }) => (
  <div className="flex items-center gap-2">
    <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
    <CustomTooltip content={tooltip}>
      <Info data-testid="info-icon" className="h-3 w-3 text-gray-400 cursor-help" />
    </CustomTooltip>
  </div>
); 