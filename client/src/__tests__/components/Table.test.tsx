import React from 'react';
import { render, screen } from '@testing-library/react';
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableRow, 
  TableHead, 
  TableCell 
} from '../../components/common/table';

describe('Table Components', () => {
  it('renders a basic table correctly', () => {
    render(
      <Table data-testid="table">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Test 1</TableCell>
            <TableCell>Passed</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Test 2</TableCell>
            <TableCell>Failed</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    
    // Check if table renders correctly
    const table = screen.getByTestId('table');
    expect(table).toBeInTheDocument();
    expect(table.tagName).toBe('TABLE');
    
    // Check headers
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    
    // Check cells
    expect(screen.getByText('Test 1')).toBeInTheDocument();
    expect(screen.getByText('Passed')).toBeInTheDocument();
    expect(screen.getByText('Test 2')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });
  
  it('applies proper classes to Table component', () => {
    render(<Table data-testid="table" />);
    
    const table = screen.getByTestId('table');
    expect(table).toHaveClass('w-full');
    expect(table).toHaveClass('caption-bottom');
    expect(table).toHaveClass('text-sm');
  });
  
  it('applies proper classes to TableHeader component', () => {
    render(
      <Table>
        <TableHeader data-testid="table-header">
          <TableRow>
            <TableHead>Header</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );
    
    const header = screen.getByTestId('table-header');
    expect(header).toHaveClass('border-b');
    expect(header).toHaveClass('bg-gray-50/50');
  });
  
  it('applies proper classes to TableBody component', () => {
    render(
      <Table>
        <TableBody data-testid="table-body">
          <TableRow>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    
    const body = screen.getByTestId('table-body');
    expect(body).toHaveClass('[&_tr:last-child]:border-0');
  });
  
  it('applies proper classes to TableRow component', () => {
    render(
      <Table>
        <TableBody>
          <TableRow data-testid="table-row">
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    
    const row = screen.getByTestId('table-row');
    expect(row).toHaveClass('border-b');
    expect(row).toHaveClass('transition-colors');
    expect(row).toHaveClass('hover:bg-gray-50/50');
  });
  
  it('applies proper classes to TableHead component', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead data-testid="table-head">Header</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );
    
    const head = screen.getByTestId('table-head');
    expect(head).toHaveClass('h-12');
    expect(head).toHaveClass('px-4');
    expect(head).toHaveClass('text-left');
    expect(head).toHaveClass('align-middle');
    expect(head).toHaveClass('font-medium');
    expect(head).toHaveClass('text-gray-500');
  });
  
  it('applies proper classes to TableCell component', () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell data-testid="table-cell">Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    
    const cell = screen.getByTestId('table-cell');
    expect(cell).toHaveClass('p-4');
    expect(cell).toHaveClass('align-middle');
  });
  
  it('accepts custom className for all components', () => {
    render(
      <Table className="custom-table" data-testid="custom-table">
        <TableHeader className="custom-header" data-testid="custom-header">
          <TableRow className="custom-row" data-testid="custom-header-row">
            <TableHead className="custom-head" data-testid="custom-head">Head</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="custom-body" data-testid="custom-body">
          <TableRow className="custom-row" data-testid="custom-body-row">
            <TableCell className="custom-cell" data-testid="custom-cell">Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    
    expect(screen.getByTestId('custom-table')).toHaveClass('custom-table');
    expect(screen.getByTestId('custom-header')).toHaveClass('custom-header');
    expect(screen.getByTestId('custom-header-row')).toHaveClass('custom-row');
    expect(screen.getByTestId('custom-head')).toHaveClass('custom-head');
    expect(screen.getByTestId('custom-body')).toHaveClass('custom-body');
    expect(screen.getByTestId('custom-body-row')).toHaveClass('custom-row');
    expect(screen.getByTestId('custom-cell')).toHaveClass('custom-cell');
  });
}); 