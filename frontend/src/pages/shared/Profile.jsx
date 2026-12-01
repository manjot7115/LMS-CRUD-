import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { facultyApi, studentApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge, { getStatusVariant } from '../../components/common/Badge';
import FormInput from '../../components/common/FormInput';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function Profile() {
  const { user, role, refreshUser } = useAuth();
  const [loading, setLoading] = useState(role === 'student');
  const [studentRecord, setStudentRecord] = useState(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: user?.department || '',
    specialization: user?.specialization || '',
    experience: user?.experience ?? 0,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (role === 'faculty' && user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        department: user.department || '',
        specialization: user.specialization || '',
        experience: user.experience ?? 0,
      });
    }
  }, [role, user]);

  useEffect(() => {
    if (role !== 'student' || !user?._id) return;
    let active = true;
    const loadStudent = async () => {
      setLoading(true);
      try {
        const res = await studentApi.getById(user._id);
        if (active) setStudentRecord(res?.student || user);
      } catch {
        if (active) setStudentRecord(user);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStudent();
    return () => {
      active = false;
    };
  }, [role, user]);

  const validateFaculty = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!form.specialization.trim()) errs.specialization = 'Specialization is required';
    const exp = Number(form.experience);
    if (Number.isNaN(exp) || exp < 0 || exp > 60) {
      errs.experience = 'Experience must be between 0 and 60 years';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFacultySubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    if (!validateFaculty()) return;

    setSaving(true);
    try {
      await facultyApi.updateMe({
        name: form.name.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
        specialization: form.specialization.trim(),
        experience: Number(form.experience),
      });
      await refreshUser();
      setFeedback({ type: 'success', message: 'Faculty profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  const activeUser = role === 'student' ? studentRecord || user : user;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">
            {role === 'faculty'
              ? 'View and update your faculty profile details.'
              : 'View your student account and academic details.'}
          </p>
        </div>
        <Badge variant={getStatusVariant(role)} className="capitalize">
          {role}
        </Badge>
      </div>

      {feedback.message && (
        <Alert
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback({ type: '', message: '' })}
        />
      )}

      {role === 'faculty' ? (
        <form
          onSubmit={handleFacultySubmit}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput
              label="Employee ID"
              name="employeeId"
              value={activeUser?.employeeId || ''}
              disabled
              hint="Employee ID cannot be changed"
            />
            <FormInput
              label="Full Name"
              name="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
              required
            />
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              required
            />
            <FormInput
              label="Department"
              name="department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              error={errors.department}
              required
            />
            <FormInput
              label="Specialization"
              name="specialization"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              error={errors.specialization}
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
              error={errors.experience}
              required
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <Alert
            type="info"
            message="In the existing backend, student record updates (PATCH /students/:id) require faculty authorization. Contact a faculty member if any of your details need correction."
          />

          <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Student ID</p>
              <p className="mt-1 font-semibold text-slate-900">{activeUser?.studentId}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Full Name</p>
              <p className="mt-1 font-semibold text-slate-900">{activeUser?.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
              <p className="mt-1 text-slate-900">{activeUser?.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Phone Number</p>
              <p className="mt-1 text-slate-900">{activeUser?.phone_no}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Department</p>
              <p className="mt-1 text-slate-900">{activeUser?.department}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Semester</p>
              <p className="mt-1 text-slate-900">Semester {activeUser?.semester}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Gender</p>
              <p className="mt-1 text-slate-900">{activeUser?.gender}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Status</p>
              <div className="mt-1">
                <Badge variant={getStatusVariant(activeUser?.status)}>{activeUser?.status}</Badge>
              </div>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-slate-500 uppercase">Address</p>
              <p className="mt-1 text-slate-900">
                {[
                  activeUser?.adress?.city,
                  activeUser?.adress?.state,
                  activeUser?.adress?.pincode,
                ]
                  .filter(Boolean)
                  .join(', ') || 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
