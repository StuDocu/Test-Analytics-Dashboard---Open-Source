import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Beaker, Bug, PieChart } from 'lucide-react';
import { useFeatureFlags } from '../../config/featureFlags';

interface NavLinkProps {
  to: string;
  current: boolean;
  children: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ to, current, children }) => {
  const baseClasses = 'inline-flex items-center px-3 py-2 rounded-md text-sm font-medium ';
  const activeClasses = 'bg-indigo-100 text-indigo-700';
  const inactiveClasses = 'text-gray-600 hover:bg-gray-100';
  
  return (
    <Link to={to} className={`${baseClasses} ${current ? activeClasses : inactiveClasses}`}>
      {children}
    </Link>
  );
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { flags } = useFeatureFlags();
  const currentPath = location.pathname;

  const isCurrentPath = (path: string) => {
    if (path === '/' && currentPath === '/') return true;
    if (path !== '/' && currentPath.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-lg font-bold text-indigo-600">Test Analytics</span>
            </div>
            
            <nav className="flex space-x-4 ml-6">
              <NavLink to="/" current={isCurrentPath('/')}>
                <Beaker className="w-4 h-4 mr-2" />
                Test Analytics
              </NavLink>

              {flags.enableTestPyramid && (
                <NavLink to="/test-pyramids" current={isCurrentPath('/test-pyramids')}>
                  <PieChart className="w-4 h-4 mr-2" />
                  Test Pyramids
                </NavLink>
              )}
              
              {flags.enableBugTracker && (
                <NavLink to="/bug-tracker" current={isCurrentPath('/bug-tracker')}>
                  <Bug className="w-4 h-4 mr-2" />
                  Bug Tracker
                </NavLink>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}; 