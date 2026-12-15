// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import { ErrorState } from '@/components/ui/states';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('management error state', () => {
  it('announces an expired session and offers a sign-in link without a retry button', () => {
    const retry = vi.fn();
    render(<ErrorState error={new ApiError(401)} onRetry={retry} />);
    expect(screen.getByRole('alert').textContent).toContain('ورود مجدد لازم است');
    expect(screen.getByRole('link', { name: 'ورود به حساب' }).getAttribute('href')).toBe('/login');
    expect(screen.queryByRole('button', { name: 'دریافت دوباره' })).toBeNull();
    expect(retry).not.toHaveBeenCalled();
  });

  it('waits for Retry-After and retries a read only when requested', () => {
    vi.useFakeTimers();
    const retry = vi.fn();
    render(<ErrorState error={new ApiError(503, { retryAfter: 2 })} onRetry={retry} />);
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'دریافت دوباره' });
    expect(button.disabled).toBe(true);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(retry).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
