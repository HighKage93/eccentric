import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { FilterBar } from '../src/components/FilterBar';

describe('FilterBar', () => {
  it('renders search input and type select', () => {
    render(<FilterBar filters={{}} onChange={vi.fn()} />);
    expect(screen.getByPlaceholderText(/search by name/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Types')).toBeInTheDocument();
  });

  it('calls onChange when search input changes', () => {
    const onChange = vi.fn();
    render(<FilterBar filters={{}} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText(/search by name/i), {
      target: { value: 'logo' },
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ q: 'logo' }));
  });

  it('calls onChange when type filter changes', () => {
    const onChange = vi.fn();
    render(<FilterBar filters={{}} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue('All Types'), { target: { value: 'image' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ type: 'image' }));
  });

  it('shows clear button when filters are active', () => {
    render(<FilterBar filters={{ q: 'logo' }} onChange={vi.fn()} />);
    expect(screen.getByText('Clear')).toBeInTheDocument();
  });
});
