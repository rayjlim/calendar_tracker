/* eslint-env jest */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Heatmap from './Heatmap';

describe('Dashboard heatmap year', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.useFakeTimers('modern');
  });

  afterEach(() => {
    jest.useRealTimers();
    global.fetch = originalFetch;
  });

  const renderHeatmap = (years, logs = []) => {
    global.fetch = jest.fn(async url => ({
      ok: true,
      json: async () => (url.includes('/years/') ? { data: years } : logs),
    }));
    return render(<Heatmap />);
  };

  it.each([
    { years: [2027] },
    { years: [2028, 2027] },
  ])('defaults to the local year with recorded years $years', async ({ years }) => {
    jest.setSystemTime(new Date(2028, 0, 1, 0, 30));
    const { container } = renderHeatmap(years);
    await screen.findByRole('option', { name: '2027' });

    const selector = screen.getByRole('combobox');
    expect(selector).toHaveValue('2028');
    expect(screen.getAllByRole('option', { name: '2028' })).toHaveLength(1);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/yearLogs/?year=2028&'),
      expect.any(Object),
    );

    const days = container.querySelectorAll('rect');
    expect(days).toHaveLength(366);
    expect(days[0]).toHaveStyle({ fill: 'blue' });

    fireEvent.change(selector, { target: { value: '2027' } });
    await screen.findByRole('option', { name: '2027', selected: true });
    expect(container.querySelectorAll('rect')).toHaveLength(365);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/yearLogs/?year=2027&'),
      expect.any(Object),
    );
  });

  it('keeps records and future days in their own cells during summer', async () => {
    jest.setSystemTime(new Date(2026, 6, 10, 9));
    const { container } = renderHeatmap([2026, 2025], [{ date: '2026-07-08' }]);
    await screen.findByRole('option', { name: '2025' });

    const days = Array.from(container.querySelectorAll('rect'));
    const today = days.findIndex(day => day.style.fill === 'blue');
    expect(days[today - 2]).toHaveClass('color-github-2');
    expect(days[today - 1]).toHaveClass('color-empty');
    expect(days[today + 1]).toHaveStyle({ fill: 'orange' });
  });
});
