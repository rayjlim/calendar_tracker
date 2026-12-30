/* eslint-env jest */
import React from 'react';
import {
  fireEvent, render, screen, within,
} from '@testing-library/react';
import TrackManager from './TrackManager';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

it('opens the selected active track report from the log form without saving a record', async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [{ id: 4, name: 'Read' }, { id: 9, name: 'Walk' }] }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        records: [{
          id: 1, date: '2025-02-02', count: 1, comment: 'Park',
        }],
      }),
    });

  render(<TrackManager />);
  const form = (await screen.findByLabelText('Walk comment')).closest('form');
  fireEvent.click(within(form).getByRole('button', { name: 'Walk' }));

  expect(await screen.findByText('Park')).toBeInTheDocument();
  expect(screen.getByText('Walk records')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(global.fetch).toHaveBeenLastCalledWith(
    expect.stringMatching(/\/track\/9\/records$/),
    expect.objectContaining({ method: 'GET' }),
  );

  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByLabelText('Walk comment')).toBeInTheDocument();
});
