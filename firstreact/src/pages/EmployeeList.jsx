import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import DataTable, { cellValue, columns } from '../components/DataTable';
import { fetchEmployees } from '../features/employees/employeeThunks';

const PAGE_SIZE = 10;
const firstNames = {
  female: ['Ananya', 'Priya', 'Aaradhya', 'Kavya', 'Diya', 'Isha', 'Meera', 'Aditi', 'Riya', 'Nisha', 'Neha', 'Pooja', 'Sneha', 'Anjali', 'Sanya', 'Shreya', 'Ishita', 'Tanvi', 'Divya', 'Radhika'],
  male: ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Rohan', 'Karan', 'Rahul', 'Vikram', 'Amit', 'Raj', 'Siddharth', 'Ravi', 'Arnav', 'Nikhil', 'Varun', 'Manish', 'Rishi', 'Akash', 'Sanjay', 'Dev'],
};
const lastNames = ['Sharma', 'Patel', 'Gupta', 'Singh', 'Kumar', 'Shah', 'Mehta', 'Nair', 'Reddy', 'Joshi', 'Iyer', 'Desai', 'Rao', 'Chopra', 'Jain', 'Verma', 'Kapoor', 'Mishra', 'Das', 'Pillai'];

function displayEmployee(employee) {
  const index = employee.id - 1;
  const names = firstNames[employee.gender] || firstNames.male;
  const firstName = names[index % names.length];
  const lastName = lastNames[(index * 7 + Math.floor(index / names.length)) % lastNames.length];
  return {
    ...employee,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${employee.id}@example.com`,
    phone: `+91 9XXXX ${String(employee.id).padStart(5, '0')}`,
  };
}

function EmployeeList() {
  const dispatch = useDispatch();
  const { records, addedRecords, fetchStatus, fetchError, lastRefreshed } = useSelector((state) => state.employees);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState({ key: 'id', direction: 'asc' });
  const [page, setPage] = useState(1);

  useEffect(() => {
    let activeRequest;
    let mounted = true;
    const refresh = () => {
      if (activeRequest) return;
      const request = dispatch(fetchEmployees());
      activeRequest = request;
      request.finally(() => {
        if (mounted && activeRequest === request) activeRequest = null;
      });
    };
    refresh();
    const interval = setInterval(refresh, 60000);
    return () => {
      mounted = false;
      clearInterval(interval);
      if (activeRequest) activeRequest.abort();
    };
  }, [dispatch]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...addedRecords, ...records.map(displayEmployee)].filter((employee) => {
      const matchesSearch = !query || columns.some(({ key }) => String(cellValue(employee, key)).toLowerCase().includes(query));
      return matchesSearch && columns.every(({ key }) => String(cellValue(employee, key)).toLowerCase().includes((filters[key] || '').trim().toLowerCase()));
    }).sort((a, b) => {
      const result = String(cellValue(a, sort.key)).localeCompare(String(cellValue(b, sort.key)), undefined, { numeric: true, sensitivity: 'base' });
      return sort.direction === 'asc' ? result : -result;
    });
  }, [addedRecords, records, search, filters, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const updateSort = (key) => {
    setSort((previous) => ({ key, direction: previous.key === key && previous.direction === 'asc' ? 'desc' : 'asc' }));
    setPage(1);
  };
  const reset = () => {
    setSearch('');
    setFilters({});
    setSort({ key: 'id', direction: 'asc' });
    setPage(1);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PEOPLE MANAGEMENT</p>
          <h1>Employees</h1>
          <p className="subtitle">Manage and explore your employee directory.</p>
        </div>
        <Link className="button button-primary" to="/employees/add"><span aria-hidden="true">+</span> Add employee</Link>
      </div>

      <section className="panel directory" aria-labelledby="directory-title">
        <div className="panel-heading">
          <div>
            <h2 id="directory-title">Employee directory <span className="count">{filtered.length}</span></h2>
            <p className="helper">Last refreshed: {lastRefreshed ? new Date(lastRefreshed).toLocaleString() : 'Not yet refreshed'}{fetchStatus === 'loading' && lastRefreshed ? ' · Refreshing...' : ''}</p>
            <p className="helper">API records use illustrative Indian names, sample emails and masked phone numbers.</p>
          </div>
          <span className="refresh-label"><span className="status-dot" /> Refreshes every minute</span>
        </div>
        <div className="toolbar">
          <label className="search-field">
            <span className="sr-only">Search employees</span>
            <span aria-hidden="true">⌕</span>
            <input aria-label="Search employees" placeholder="Search employees..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
          </label>
          <button className="button button-secondary" onClick={reset}>Reset filters</button>
        </div>
        {fetchError && <div role="alert" className="notice notice-error">Could not refresh employees: {fetchError}</div>}
        {fetchStatus === 'loading' && !lastRefreshed && <p className="empty-state" role="status">Loading employees...</p>}
        {(lastRefreshed || addedRecords.length > 0) && (
          <>
            <DataTable rows={pageRows} filters={filters} onFilter={(key, value) => { setFilters((previous) => ({ ...previous, [key]: value })); setPage(1); }} sort={sort} onSort={updateSort} />
            {filtered.length === 0 && <p className="empty-state">No employees match your filters.</p>}
            <div className="pagination">
              <span>{filtered.length ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length}` : 'Showing 0 employees'}</span>
              <div className="pagination-controls">
                <button className="button button-secondary" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
                <span>Page {currentPage} of {pageCount}</span>
                <button className="button button-secondary" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}

export default EmployeeList;
