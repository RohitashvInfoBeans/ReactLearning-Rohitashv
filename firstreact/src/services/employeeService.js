const API_URL = 'https://dummyjson.com/users';

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`);
  }
  return response.json();
}

export function getEmployees(signal) {
  return request(`${API_URL}?limit=0`, { signal });
}

export function createEmployee(employee, signal) {
  return request(`${API_URL}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employee),
    signal,
  });
}
