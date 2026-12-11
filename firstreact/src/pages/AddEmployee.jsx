import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { clearAddStatus } from '../features/employees/employeeSlice';
import { addEmployee } from '../features/employees/employeeThunks';

const emptyForm = { firstName: '', lastName: '', email: '', age: '', gender: '', phone: '', department: '' };
const fields = [
  { name: 'firstName', label: 'First name', placeholder: 'e.g. John' },
  { name: 'lastName', label: 'Last name', placeholder: 'e.g. Doe' },
  { name: 'email', label: 'Email address', type: 'email', placeholder: 'john.doe@example.com' },
  { name: 'age', label: 'Age', type: 'number', placeholder: 'e.g. 30' },
  { name: 'gender', label: 'Gender', type: 'select' },
  { name: 'phone', label: 'Phone number', type: 'tel', placeholder: 'e.g. 1234567890' },
  { name: 'department', label: 'Department', placeholder: 'e.g. Engineering' },
];

function validate(form) {
  const errors = {};
  for (const field of fields) {
    if (!form[field.name].trim()) errors[field.name] = `${field.label} is required.`;
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (form.age.trim() && (!Number.isInteger(Number(form.age)) || Number(form.age) < 1 || Number(form.age) > 120)) errors.age = 'Enter a whole number between 1 and 120.';
  return errors;
}

function AddEmployee() {
  const dispatch = useDispatch();
  const { addStatus, addError } = useSelector((state) => state.employees);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(clearAddStatus());
  }, [dispatch]);

  const submit = async (event) => {
    event.preventDefault();
    if (addStatus === 'loading') return;
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;
    const result = await dispatch(addEmployee({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      age: Number(form.age),
      gender: form.gender,
      phone: form.phone.trim(),
      company: { department: form.department.trim() },
    }));
    if (addEmployee.fulfilled.match(result)) {
      setForm(emptyForm);
      setErrors({});
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PEOPLE MANAGEMENT</p>
          <h1>Add an employee</h1>
          <p className="subtitle">Enter the details below to add someone to your directory.</p>
        </div>
        <Link className="back-link" to="/employees"><span aria-hidden="true">← </span>Back to employees</Link>
      </div>
      <section className="panel form-panel" aria-labelledby="form-title">
        <div className="form-heading">
          <h2 id="form-title">Employee details</h2>
          <p className="helper">All fields are required.</p>
        </div>
        {addStatus === 'succeeded' && <div role="status" className="notice notice-success">Employee added successfully. DummyJSON simulates this request, so the record is available only in this session.</div>}
        {addStatus === 'failed' && <div role="alert" className="notice notice-error">Could not add employee: {addError}</div>}
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            {fields.map(({ name, label, type = 'text', placeholder }) => (
              <div className="field" key={name}>
                <label htmlFor={name}>{label} <span aria-hidden="true">*</span></label>
                {type === 'select' ? (
                  <select id={name} required value={form[name]} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} onChange={(event) => setForm({ ...form, [name]: event.target.value })}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                  </select>
                ) : (
                  <input id={name} type={type} required placeholder={placeholder} value={form[name]} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
                )}
                {errors[name] && <span className="field-error" id={`${name}-error`}>{errors[name]}</span>}
              </div>
            ))}
          </div>
          <div className="form-actions">
            <Link className="button button-secondary" to="/employees">Cancel</Link>
            <button className="button button-primary" type="submit" disabled={addStatus === 'loading'}>{addStatus === 'loading' ? 'Adding employee...' : 'Add employee'}</button>
          </div>
        </form>
      </section>
    </>
  );
}

export default AddEmployee;
