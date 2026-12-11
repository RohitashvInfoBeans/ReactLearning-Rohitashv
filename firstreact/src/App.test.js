import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import employeeReducer from './features/employees/employeeSlice';

const employee = {
  id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com',
  age: 30, gender: 'female', phone: '123', company: { department: 'Engineering' },
};

function renderApp(path = '/employees') {
  const store = configureStore({ reducer: { employees: employeeReducer } });
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </MemoryRouter>
    </Provider>
  );
  return { ...result, store };
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ users: [employee] }),
  });
});

afterEach(() => {
  jest.useRealTimers();
  delete global.fetch;
});

test('filters and sorts the directory and resets the filters', async () => {
  const { store } = renderApp();
  expect(await screen.findByText('Ananya')).toBeInTheDocument();
  expect(screen.getByText('ananya.sharma.1@example.com')).toBeInTheDocument();
  expect(screen.getByText('+91 9XXXX 00001')).toBeInTheDocument();
  expect(store.getState().employees.records[0].firstName).toBe('Ada');
  expect(store.getState().employees.records[0].email).toBe('ada@example.com');
  expect(store.getState().employees.records[0].phone).toBe('123');
  fireEvent.change(screen.getByLabelText('Search employees'), { target: { value: 'ananya' } });
  expect(screen.getByText('Ananya')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Search employees'), { target: { value: 'ananya.sharma.1@example.com' } });
  fireEvent.change(screen.getByLabelText('Filter Phone'), { target: { value: '+91' } });
  expect(screen.getByText('Ananya')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Filter First name'), { target: { value: 'Grace' } });
  expect(screen.getByText('No employees match your filters.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
  expect(screen.getByText('Ananya')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /First name/ }));
  expect(screen.getByRole('columnheader', { name: /First name/ })).toHaveAttribute('aria-sort', 'ascending');
});

test('polls once per minute, preserves filters, and stops on unmount', async () => {
  jest.useFakeTimers();
  const { unmount } = renderApp();
  await act(async () => {});
  expect(global.fetch).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByLabelText('Search employees'), { target: { value: 'ananya' } });
  await act(async () => { jest.advanceTimersByTime(60000); });
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(screen.getByLabelText('Search employees')).toHaveValue('ananya');
  expect(screen.getByText('Ananya')).toBeInTheDocument();
  unmount();
  await act(async () => { jest.advanceTimersByTime(60000); });
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('validates and posts a new employee, then keeps it in the directory', async () => {
  global.fetch.mockImplementation(async (url, options) => ({
    ok: true,
    json: async () => options?.method === 'POST'
      ? { ...JSON.parse(options.body), id: 209 }
      : { users: [employee] },
  }));
  renderApp('/employees/add');
  fireEvent.click(screen.getByRole('button', { name: 'Add employee' }));
  expect(screen.getByText('First name is required.')).toBeInTheDocument();
  const values = {
    'First name': 'Grace', 'Last name': 'Hopper', 'Email address': 'grace@example.com',
    Age: '40', Gender: 'female', 'Phone number': '1234567890', Department: 'Engineering',
  };
  Object.entries(values).forEach(([label, value]) => {
    fireEvent.change(screen.getByLabelText(new RegExp(`^${label}`)), { target: { value } });
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add employee' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Employee added successfully');
  expect(screen.getByLabelText(/^First name/)).toHaveValue('');
  expect(global.fetch.mock.calls[0][0]).toBe('https://dummyjson.com/users/add');
  fireEvent.click(screen.getByRole('link', { name: 'Back to employees' }));
  expect(await screen.findByText('Grace')).toBeInTheDocument();
  expect(await screen.findByText('Ananya')).toBeInTheDocument();
  expect(within(screen.getByRole('table')).getByText('Hopper')).toBeInTheDocument();
  expect(screen.getByText('grace@example.com')).toBeInTheDocument();
  expect(screen.getByText('1234567890')).toBeInTheDocument();
});

test('shows a GET error instead of an empty directory', async () => {
  global.fetch.mockRejectedValueOnce(new Error('Network unavailable'));
  renderApp();
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable'));
});

test('does not overlap polling requests and aborts a pending request on unmount', async () => {
  jest.useFakeTimers();
  global.fetch.mockImplementation(() => new Promise(() => {}));
  const { unmount } = renderApp();
  const signal = global.fetch.mock.calls[0][1].signal;
  await act(async () => { jest.advanceTimersByTime(120000); });
  expect(global.fetch).toHaveBeenCalledTimes(1);
  unmount();
  expect(signal.aborted).toBe(true);
});
