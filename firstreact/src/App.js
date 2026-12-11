import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import EmployeeList from './pages/EmployeeList';
import AddEmployee from './pages/AddEmployee';
import './App.css';

function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">E</span>
            <div>
              <span className="brand-name">Employee Hub</span>
              <span className="brand-caption">REACT-ROHITASHV JAIN</span>
            </div>
          </div>
          <nav aria-label="Main navigation">
            <NavLink end to="/employees">Employees</NavLink>
            <NavLink to="/employees/add">Add employee</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/employees" replace />} />
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/add" element={<AddEmployee />} />
          <Route path="*" element={<div className="panel"><h1>Page not found</h1><NavLink to="/employees">Back to employees</NavLink></div>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
