import React from 'react';
import { LucideIcon } from 'lucide-react';

interface TestStatusBadgeProps {
  icon: LucideIcon;
  count: number;
  label: string;
  color: string;
}

export const TestStatusBadge: React.FC<TestStatusBadgeProps> = ({ 
  icon: Icon, 
  count, 
  label, 
  color 
}) => (
  <span className={`text-xs ${color}`}>
    <Icon data-testid="status-icon" className="h-3 w-3 inline mr-1" />
    {count} {label}
  </span>
); 