import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { facultyApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import FormInput from '../../components/common/FormInput';

export default function FacultyForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    employeeId: '',
    department: '',
    specialization: '',
    experience: '0',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address (e.g. name@domain.edu)';
    }
    if (!form.password) errs.password = 'Password is required';
    if (!form.employeeId.trim()) {
      errs.employeeId = 'Employee ID is required';
    } else if (!/^[a-zA-Z0-9]+$/.test(form.employeeId.trim())) {
      errs.employeeId = 'Employee ID can only contain letters and numbers';
    }
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!form.specialization.trim()) errs.specialization = 'Specialization is required';
    const exp = Number(form.experience);
    if (form.experience === '' || Number.isNaN(exp) || exp < 0 || exp > 60) {
      errs.experience = 'Experience must be between 0 and 60 years';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      employeeId: form.employeeId.trim().toUpperCase(),
      department: form.department.trim(),
      specialization: form.specialization.trim(),
      experience: Number(form.experience),
    };

    try {
      const res = await facultyApi.register(payload);
      navigate('/faculty', {
        state: {
          success: res?.recoveredFrom500
            ? `Faculty "${payload.name}" was registered in the database.`
            : `Faculty "${payload.name}" registered successfully.`,
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to register faculty member.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/faculty"
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Back to faculty directory"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Register Faculty</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create a new faculty account using the Faculty schema fields.
          </p>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormInput
            label="Employee ID"
            name="employeeId"
            value={form.employeeId}
            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            placeholder="e.g. FAC102"
            hint="Alphanumeric only"
            error={fieldErrors.employeeId}
            required
          />
          <FormInput
            label="Full Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={fieldErrors.name}
            required
          />
          <FormInput
            label="Email Address"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={fieldErrors.email}
            required
          />
          <FormInput
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={fieldErrors.password}
            required
          />
          <FormInput
            label="Department"
            name="department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            error={fieldErrors.department}
            required
          />
          <FormInput
            label="Specialization"
            name="specialization"
            value={form.specialization}
            onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            error={fieldErrors.specialization}
            required
          />
          <FormInput
            label="Experience (Years)"
            name="experience"
            type="number"
            min={0}
            max={60}
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            error={fieldErrors.experience}
            required
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            to="/faculty"
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Registering...' : 'Register Faculty'}
          </button>
        </div>
      </form>
    </div>
  );
}
