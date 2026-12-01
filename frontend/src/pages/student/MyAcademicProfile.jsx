import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Mail, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { studentApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge, { getStatusVariant } from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MyAcademicProfile() {
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?._id) return;
    let active = true;
    const loadOwnRecord = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await studentApi.getById(user._id);
        if (active) setRecord(res?.student || user);
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load your academic record.');
          setRecord(user);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOwnRecord();
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) return <LoadingSpinner label="Loading your academic record..." />;

  const student = record || user;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Academic Record</h1>
          <p className="text-sm text-slate-500 mt-1">
            Official enrollment, department, semester, and personal information.
          </p>
        </div>
        <Badge variant={getStatusVariant(student?.status)}>{student?.status || 'Active'}</Badge>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <Alert
        type="info"
        message="This record is read-only for students because the backend restricts PATCH /students/:id to faculty accounts."
      />

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-14 h-14 rounded-full bg-navy-900 text-white flex items-center justify-center text-xl font-bold">
            {student?.name?.charAt(0)?.toUpperCase() || 'S'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{student?.name}</h2>
            <p className="text-sm text-slate-500">
              {student?.studentId} • {student?.department} • Semester {student?.semester}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-navy-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
              <p className="mt-0.5 text-slate-900">{student?.email}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 text-navy-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Phone Number</p>
              <p className="mt-0.5 text-slate-900">{student?.phone_no}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-navy-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Admission Date</p>
              <p className="mt-0.5 text-slate-900">
                {student?.admissionDate
                  ? new Date(student.admissionDate).toLocaleDateString()
                  : 'Not recorded'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-navy-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Address</p>
              <p className="mt-0.5 text-slate-900">
                {[student?.adress?.city, student?.adress?.state, student?.adress?.pincode]
                  .filter(Boolean)
                  .join(', ') || 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-navy-700" />
          <h3 className="font-semibold text-navy-900">Enrolled Courses</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {student?.course?.length ? (
            student.course.map((course) => (
              <div key={course._id || course} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {course.courseName || 'Course'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {course.courseCode} • {course.department} • Semester {course.semester}
                  </p>
                </div>
                <Badge variant="blue">Enrolled</Badge>
              </div>
            ))
          ) : (
            <p className="px-6 py-8 text-sm text-slate-500 text-center">
              No courses currently assigned to your record.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
