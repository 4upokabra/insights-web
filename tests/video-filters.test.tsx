import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VideoFilters } from '@/features/videos/components/video-filters';
import { DEFAULT_QUERY } from '@/features/videos/lib/query';

describe('VideoFilters', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('applies the text filter once, after the debounce', () => {
    const onChange = vi.fn();
    render(<VideoFilters query={DEFAULT_QUERY} onChange={onChange} debounceMs={300} />);
    const input = screen.getByPlaceholderText('Префикс video_id');

    fireEvent.change(input, { target: { value: 'vid' } });
    fireEvent.change(input, { target: { value: 'video_1' } });
    act(() => vi.advanceTimersByTime(299));
    expect(onChange).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ q: 'video_1', minViews: 0 });
  });

  it('shows a validation error and does not query the backend', () => {
    const onChange = vi.fn();
    render(<VideoFilters query={DEFAULT_QUERY} onChange={onChange} debounceMs={0} />);

    fireEvent.change(screen.getByLabelText('Просмотров от'), { target: { value: '-5' } });
    act(() => vi.advanceTimersByTime(1));

    expect(screen.getByText('Не меньше 0')).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('applies selects immediately', () => {
    const onChange = vi.fn();
    render(<VideoFilters query={DEFAULT_QUERY} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Строк на странице'), { target: { value: '100' } });
    expect(onChange).toHaveBeenCalledWith({ size: 100 });
  });
});
