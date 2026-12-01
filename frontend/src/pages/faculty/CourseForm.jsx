import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import FormInput from '../../components/common/FormInput';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    courseName: '',
    courseCode: '',
    description: '',
    department: '',
    semester: '1',
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [notOwner, setNotOwner] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    const loadCourse = async () => {
      setLoading(true);
      try {
        const data = await courseApi.getById(id);
        if (!active) return;
        const ownerId = data.faculty?._id || data.faculty;
        if (ownerId && user?._id && ownerId !== user._id) {
          setNotOwner(true);
        }
        setForm({
          courseName: data.courseName || '',
          courseCode: data.courseCode || '',
          description: data.description || '',
          department: data.department || '',
          semester: String(data.semester ?? '1'),
        });
      } catch (err) {
        if (active) setError(err.message || 'Failed to load course.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCourse();
    return () => {
      active = false;
    };
  }, [id, isEdit, user]);

  const validate = () => {
    const errs = {};
    if (!form.courseName.trim()) errs.courseName = 'Course name is required';
    if (!form.courseCode.trim()) {
      errs.courseCode = 'Course code is required';
    } else if (!/^[a-zA-Z0-9]+$/.test(form.courseCode.trim())) {
      errs.courseCode = 'Course code can only contain letters and numbers';
    }

    const descLen = form.description.trim().length;
    if (!descLen) {
      errs.description = 'Description is required';
    } else if (descLen < 20 || descLen > 50) {
      errs.description = 'Description must be between 20 and 50 characters (schema rule)';
    }

    const deptLen = form.department.trim().length;
    if (!deptLen) {
      errs.department = 'Department is required';
    } else if (deptLen < 2 || deptLen > 100) {
      errs.department = 'Department must be between 2 and 100 characters';
    }

    const sem = Number(form.semester);
    if (Number.isNaN(sem) || sem < 1 || sem > 8) {
      errs.semester = 'Semester must be between 1 and 8';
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
      courseName: form.courseName.trim(),
      courseCode: form.courseCode.trim().toUpperCase(),
      description: form.description.trim(),
      department: form.department.trim(),
      semester: Number(form.semester),
    };

    try {
      if (isEdit) {
        await courseApi.update(id, payload);
        navigate('/courses', {
          state: { success: `Course "${payload.courseName}" updated successfully.` },
        });
      } else {
        await courseApi.create(payload);
        navigate('/courses', {
          state: { success: `Course "${payload.courseName}" created successfully.` },
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to save course.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading course..." />;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/courses"
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          aria-label="Back to courses"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            {isEdit ? 'Edit Course' : 'Create Course'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isEdit
              ? 'Update your assigned course details.'
              : 'New courses are automatically assigned to your faculty account.'}
          </p>
        </div>
      </div>

      {notOwner && (
        <Alert
          type="warning"
          message="This course belongs to another faculty member. The backend allows updates only by the course creator."
        />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormInput
            label="Course Name"
            name="courseName"
            value={form.courseName}
            onChange={(e) => setForm({ ...form, courseName: e.target.value })}
            placeholder="e.g. Data Structures"
            error={fieldErrors.courseName}
            required
          />
          <FormInput
            label="Course Code"
            name="courseCode"
            value={form.courseCode}
            onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
            placeholder="e.g. CS201"
            error={fieldErrors.courseCode}
            hint="Alphanumeric only (auto-uppercased)"
            required
          />
          <FormInput
            label="Department"
            name="department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder="e.g. Computer Science"
            error={fieldErrors.department}
            required
          />
          <FormInput
            label="Semester"
            name="semester"
            as="select"
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            error={fieldErrors.semester}
            options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
              value: String(s),
              label: `Semester ${s}`,
            }))}
            required
          />
        </div>

        <FormInput
          label="Description"
          name="description"
          as="textarea"
          rows={3}
          maxLength={50}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Concise summary (20 to 50 characters)"
          hint={`${form.description.trim().length}/50 characters (minimum 20 required by schema)`}
          error={fieldErrors.description}
          required
        />

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            to="/courses"
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || notOwner}
            className="inline-flex items-center gap-2 px-5 py-2 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  );
}
