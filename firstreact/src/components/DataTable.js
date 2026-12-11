export const columns = [
  { key: 'id', label: 'Employee ID' },
  { key: 'firstName', label: 'First name' },
  { key: 'lastName', label: 'Last name' },
  { key: 'email', label: 'Email' },
  { key: 'gender', label: 'Gender' },
  { key: 'age', label: 'Age' },
  { key: 'phone', label: 'Phone' },
  { key: 'department', label: 'Department' },
];

export function cellValue(employee, key) {
  return key === 'department' ? employee.company?.department ?? '' : employee[key] ?? '';
}

function DataTable({ rows, filters, onFilter, sort, onSort }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map(({ key, label }) => (
              <th key={key} scope="col" aria-sort={sort.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button className="sort-button" onClick={() => onSort(key)}>
                  {label} <span aria-hidden="true">{sort.key === key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                </button>
              </th>
            ))}
          </tr>
          <tr className="filter-row">
            {columns.map(({ key, label }) => (
              <th key={key}>
                <input aria-label={`Filter ${label}`} placeholder="Filter..." value={filters[key] || ''} onChange={(event) => onFilter(key, event.target.value)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((employee) => (
            <tr key={employee.localKey || `api-${employee.id}`}>
              {columns.map(({ key }) => <td key={key}>{cellValue(employee, key) || '—'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
