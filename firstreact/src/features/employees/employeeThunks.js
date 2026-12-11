import { createAsyncThunk } from '@reduxjs/toolkit';
import { createEmployee, getEmployees } from '../../services/employeeService';

export const fetchEmployees = createAsyncThunk(
  'employees/fetch',
  async (_, { signal }) => {
    const data = await getEmployees(signal);
    if (!Array.isArray(data.users)) {
      throw new Error('The server returned an invalid employee list.');
    }
    return { users: data.users, refreshedAt: new Date().toISOString() };
  }
);

export const addEmployee = createAsyncThunk(
  'employees/add',
  async (employee, { signal }) => {
    const result = await createEmployee(employee, signal);
    if (!result || typeof result.id !== 'number') {
      throw new Error('The server returned an invalid employee record.');
    }
    return result;
  },
  { condition: (_, { getState }) => getState().employees.addStatus !== 'loading' }
);
