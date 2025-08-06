import React from 'react';
import { render } from '@testing-library/react';
import App from '../../App';

// Mock the required dependencies to avoid import issues
jest.mock('../../lib/api', () => ({}));
jest.mock('../../utils/apiUtils', () => ({}));

// Mock React.lazy directly
jest.mock('react', () => {
  const originalReact = jest.requireActual('react');
  return {
    ...originalReact,
    lazy: (importFn: () => Promise<any>) => {
      return function LazyComponent(props: any) {
        return <div>Mocked Lazy Component</div>;
      };
    }
  };
});

// Mock the Header component
jest.mock('../../components/common/Header', () => ({
  Header: () => <header data-testid="header">Header Mock</header>
}));

// Mock ErrorBoundary component
jest.mock('../../components/common/ErrorBoundary', () => ({
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

// Mock LoadingSpinner component
jest.mock('../../components/common/LoadingSpinner', () => ({
  LoadingSpinner: () => <div data-testid="loading">Loading...</div>
}));

// Mock the Router components
jest.mock('react-router-dom', () => ({
  Routes: ({ children }: { children: React.ReactNode }) => <div data-testid="routes">{children}</div>,
  Route: ({ element }: { element: React.ReactNode }) => <div>{element}</div>,
  BrowserRouter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Navigate: ({ to, replace }: { to: string, replace?: boolean }) => <div data-testid={`navigate-${to}`}>Navigate to {to}</div>
}));

describe('App Component', () => {
  it('renders without crashing', () => {
    // A simplified test just to check if the App component renders
    const { container } = render(<App />);
    expect(container).toBeTruthy();
  });
}); 