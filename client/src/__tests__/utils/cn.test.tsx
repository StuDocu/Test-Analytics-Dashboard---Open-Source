import { cn } from '../../utils/cn';

describe('cn utility', () => {
  it('combines class names', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2');
  });

  it('filters out falsy values', () => {
    expect(cn('class1', false && 'class2', null, undefined, 0, 'class3')).toBe('class1 class3');
  });

  it('handles conditional classes', () => {
    const condition = true;
    expect(cn('base', condition ? 'active' : 'inactive')).toBe('base active');
    
    const condition2 = false;
    expect(cn('base', condition2 ? 'active' : 'inactive')).toBe('base inactive');
  });

  it('merges tailwind classes properly', () => {
    // Conflicting classes - the last one should win
    expect(cn('p-2 m-2', 'p-4')).toBe('m-2 p-4');
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    
    // Class variants
    expect(cn('p-2 hover:p-4', 'hover:p-6')).toBe('p-2 hover:p-6');
  });

  it('handles complex tailwind combinations', () => {
    const result = cn(
      'text-sm font-medium',
      'text-gray-700 dark:text-gray-200',
      'rounded-md p-2',
      'bg-white dark:bg-gray-800',
      'hover:bg-gray-100 dark:hover:bg-gray-700'
    );
    
    // This checks that the classes are all there, though order may vary 
    // depending on how tailwind-merge processes them
    expect(result).toContain('text-sm');
    expect(result).toContain('font-medium');
    expect(result).toContain('text-gray-700');
    expect(result).toContain('dark:text-gray-200');
    expect(result).toContain('rounded-md');
    expect(result).toContain('p-2');
    expect(result).toContain('bg-white');
    expect(result).toContain('dark:bg-gray-800');
    expect(result).toContain('hover:bg-gray-100');
    expect(result).toContain('dark:hover:bg-gray-700');
  });
}); 