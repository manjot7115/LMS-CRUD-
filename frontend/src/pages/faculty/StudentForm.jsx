import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { courseApi, studentApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import FormInput from '../../components/common/FormInput';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function StudentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    studentId: '',
    name: '',
    email: '',
    password: '',
    phone_no: '',
    gender: 'Male',
    department: '',
    semester: '1',
    course: [],
    city: '',
    state: '',
    pincode: '',
    admissionDate: '',
    status: 'Active',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const coursesData = await courseApi.getAll();
        if (!active) return;
        setCourses(Array.isArray(coursesData) ? coursesData : []);

        if (isEdit) {
          const res = await studentApi.getById(id);
          const s = res?.student;
          if (!active || !s) return;
          setForm({
            studentId: s.studentId || '',
            name: s.name || '',
            email: s.email || '',
            password: '',
            phone_no: s.phone_no || '',
            gender: s.gender || 'Male',
            department: s.department || '',
            semester: String(s.semester ?? '1'),
            course: Array.isArray(s.course) ? s.course.map((c) => c._id || c) : [],
            city: s.adress?.city || '',
            state: s.adress?.state || '',
            pincode: s.adress?.pincode || '',
            admissionDate: s.admissionDate ? s.admissionDate.slice(0, 10) : '',
            status: s.status || 'Active',
          });
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load form data.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const toggleCourse = (courseId) => {
    setForm((prev) => {
      const exists = prev.course.includes(courseId);
      return {
        ...prev,
        course: exists
          ? prev.course.filter((c) => c !== courseId)
          : [...prev.course, courseId],
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!isEdit) {
      if (!form.studentId.trim()) {
        errs.studentId = 'Student ID is required';
      } else if (!/^[a-zA-Z0-9]+$/.test(form.studentId.trim())) {
        errs.studentId = 'Student ID can only contain letters and numbers';
      }
      if (!form.password) {
        errs.password = 'Password is required';
      }
    }
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address (e.g. name@domain.com)';
    }
    if (!form.phone_no.trim()) {
      errs.phone_no = 'Phone number is required';
    } else if (!/^\+?[0-9]{7,15}$/.test(form.phone_no.trim())) {
      errs.phone_no = 'Please enter a valid phone number (digits only, 7-15 characters)';
    }
    if (!form.department.trim()) errs.department = 'Department is required';
    if (!isEdit && form.course.length === 0) {
      errs.course = 'Select at least one course (required by backend)';
    }
    const sem = Number(form.semester);
    if (Number.isNaN(sem) || sem < 1 || sem > 8) {
      errs.semester = 'Semester must be between 1 and 8';
    }
    if (form.pincode.trim() && !/^[1-9][0-9]{5}$/.test(form.pincode.trim())) {
      errs.pincode = 'Please enter a valid 6-digit Indian pincode';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    const adress = {};
    if (form.city.trim()) adress.city = form.city.trim();
    if (form.state.trim()) adress.state = form.state.trim();
    if (form.pincode.trim()) adress.pincode = form.pincode.trim();

    setSubmitting(true);
    try {
      if (isEdit) {
        const payload = {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone_no: form.phone_no.trim(),
          gender: form.gender,
          department: form.department.trim(),
          semester: Number(form.semester),
          course: form.course,
          status: form.status,
          ...(Object.keys(adress).length > 0 && { adress }),
          ...(form.admissionDate && { admissionDate: form.admissionDate }),
        };
        await studentApi.update(id, payload);
        navigate('/students', {
          state: { success: `Student "${payload.name}" updated successfully.` },
        });
      } else {
        const payload = {
          studentId: form.studentId.trim().toUpperCase(),
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone_no: form.phone_no.trim(),
          gender: form.gender,
          department: form.department.trim(),
          semester: Number(form.semester),
          course: form.course,
          status: form.status,
          ...(Object.keys(adress).length > 0 && { adress }),
          ...(form.admissionDate && { admissionDate: form.admissionDate }),
        };
        const res = await studentApi.create(payload);
        navigate('/students', {
          state: {
            success: res?.recoveredFrom500
              ? `Student "${payload.name}" was created in the database.`
              : `Student "${payload.name}" created successfully.`,
          },
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to save student record.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading student form..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/students"
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Back to students"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            {isEdit ? 'Edit Student' : 'Add Student'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isEdit
              ? 'Update student personal, academic, and course enrollment details.'
              : 'Create a new student account and enroll in courses.'}
          </p>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-6"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormInput
            label="Student ID"
            name="studentId"
            value={form.studentId}
            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            placeholder="e.g. STU101"
            disabled={isEdit}
            hint={isEdit ? 'Student ID cannot be modified' : 'Alphanumeric only'}
            error={fieldErrors.studentId}
            required={!isEdit}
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
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={fieldErrors.email}
            required
          />
          {!isEdit && (
            <FormInput
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={fieldErrors.password}
              required
            />
          )}
          <FormInput
            label="Phone Number"
            name="phone_no"
            value={form.phone_no}
            onChange={(e) => setForm({ ...form, phone_no: e.target.value })}
            placeholder="e.g. 9876543210"
            error={fieldErrors.phone_no}
            required
          />
          <FormInput
            label="Gender"
            name="gender"
            as="select"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            options={[
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Others', label: 'Others' },
            ]}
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
            label="Semester"
            name="semester"
            as="select"
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
              value: String(s),
              label: `Semester ${s}`,
            }))}
            error={fieldErrors.semester}
            required
          />
          <FormInput
            label="Status"
            name="status"
            as="select"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
              { value: 'Pending', label: 'Pending' },
            ]}
          />
          <FormInput
            label="Admission Date"
            name="admissionDate"
            type="date"
            value={form.admissionDate}
            onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
          />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-800 mb-3">Address (Optional)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormInput
              label="City"
              name="city"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <FormInput
              label="State"
              name="state"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
            <FormInput
              label="Pincode"
              name="pincode"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              placeholder="e.g. 110001"
              maxLength={6}
              error={fieldErrors.pincode}
              hint="6-digit Indian postal code (optional)"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Enrolled Courses {!isEdit && <span className="text-red-500">*</span>}
          </label>
          {courses.length === 0 ? (
            <Alert
              type="warning"
              message="No courses exist yet. Create a course first before creating a student."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto p-3 rounded-lg border border-slate-200 bg-slate-50/50">
              {courses.map((c) => (
                <label
                  key={c._id}
                  className="flex items-start gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer hover:border-navy-600"
                >
                  <input
                    type="checkbox"
                    checked={form.course.includes(c._id)}
                    onChange={() => toggleCourse(c._id)}
                    className="mt-0.5 rounded border-slate-300 text-navy-800"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{c.courseName}</p>
                    <p className="text-xs text-slate-500">
                      {c.courseCode} • Sem {c.semester}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}
          {fieldErrors.course && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.course}</p>
          )}
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            to="/students"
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
            {submitting ? 'Saving...' : isEdit ? 'Update Student' : 'Create Student'}
          </button>
        </div>
      </form>
    </div>
  );
}
