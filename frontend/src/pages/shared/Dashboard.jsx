import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  Plus,
  UserCheck,
  UserPlus,
  Users,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseApi, facultyApi, studentApi } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import Badge, { getStatusVariant } from '../../components/common/Badge';

export default function Dashboard() {
  const { user, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [studentDetail, setStudentDetail] = useState(null);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        if (role === 'faculty') {
          const [cData, sData, fData] = await Promise.all([
            courseApi.getAll(),
            studentApi.getAll(),
            facultyApi.getAll(),
          ]);
          if (!active) return;
          setCourses(Array.isArray(cData) ? cData : []);
          setStudents(Array.isArray(sData) ? sData : []);
          setFacultyList(Array.isArray(fData) ? fData : []);
        } else if (role === 'student' && user?._id) {
          const [cData, sRes] = await Promise.all([
            courseApi.getAll(),
            studentApi.getById(user._id),
          ]);
          if (!active) return;
          setCourses(Array.isArray(cData) ? cData : []);
          setStudentDetail(sRes?.student || user);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, [role, user]);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  const myCourses =
    role === 'faculty'
      ? courses.filter((c) => (c.faculty?._id || c.faculty) === user?._id)
      : studentDetail?.course || [];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-navy-900 to-navy-700 rounded-2xl p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-400/20 text-sky-200 border border-sky-300/30">
                {role}
              </span>
              {user?.department && (
                <span className="text-xs text-sky-100/80">{user.department}</span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold">Welcome back, {user?.name}</h1>
            <p className="mt-1 text-sm text-sky-100/80">
              {role === 'faculty'
                ? 'Manage courses, students, and academic records from your faculty portal.'
                : 'View your enrolled courses, semester progress, and academic record.'}
            </p>
          </div>
          <Link
            to="/profile"
            className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-sm font-medium transition-colors"
          >
            View Profile
          </Link>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {role === 'faculty' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Total Courses"
              value={courses.length}
              subtitle="Across all departments"
              icon={BookOpen}
            />
            <StatCard
              title="My Assigned Courses"
              value={myCourses.length}
              subtitle="Courses you created"
              icon={Layers}
            />
            <StatCard
              title="Total Students"
              value={students.length}
              subtitle="Registered in LMS"
              icon={GraduationCap}
            />
            <StatCard
              title="Total Faculty"
              value={facultyList.length}
              subtitle="Active teaching staff"
              icon={Users}
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/courses/new"
                className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-navy-600 hover:bg-sky-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Plus className="w-5 h-5 text-navy-700" />
                  <span className="text-sm font-medium text-slate-800">Create Course</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/students/new"
                className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-navy-600 hover:bg-sky-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <UserPlus className="w-5 h-5 text-navy-700" />
                  <span className="text-sm font-medium text-slate-800">Add Student</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/faculty/new"
                className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-navy-600 hover:bg-sky-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <UserCheck className="w-5 h-5 text-navy-700" />
                  <span className="text-sm font-medium text-slate-800">Register Faculty</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                <h2 className="font-semibold text-navy-900">Recent Courses</h2>
                <Link to="/courses" className="text-xs font-medium text-navy-700 hover:underline">
                  View all
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {courses.slice(0, 5).map((course) => (
                  <div key={course._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {course.courseName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {course.courseCode} • {course.department} • Sem {course.semester}
                      </p>
                    </div>
                    <Badge variant="navy">{course.faculty?.name || 'Unassigned'}</Badge>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="px-5 py-6 text-sm text-slate-500 text-center">No courses yet.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                <h2 className="font-semibold text-navy-900">Recent Students</h2>
                <Link to="/students" className="text-xs font-medium text-navy-700 hover:underline">
                  View all
                </Link>
              </div>
              <div className="divide-y divide-slate-100">
                {students.slice(0, 5).map((student) => (
                  <div key={student._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{student.name}</p>
                      <p className="text-xs text-slate-500">
                        {student.studentId} • {student.department} • Sem {student.semester}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(student.status)}>{student.status}</Badge>
                  </div>
                ))}
                {students.length === 0 && (
                  <p className="px-5 py-6 text-sm text-slate-500 text-center">No students yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Enrolled Courses"
              value={myCourses.length}
              subtitle="Assigned to your record"
              icon={BookOpen}
            />
            <StatCard
              title="Course Catalog"
              value={courses.length}
              subtitle="Available courses"
              icon={Layers}
            />
            <StatCard
              title="Current Semester"
              value={`Sem ${studentDetail?.semester ?? user?.semester ?? '-'}`}
              subtitle={studentDetail?.department || user?.department}
              icon={GraduationCap}
            />
            <StatCard
              title="Academic Status"
              value={studentDetail?.status || user?.status || 'Active'}
              subtitle={`ID: ${studentDetail?.studentId || user?.studentId || '-'}`}
              icon={UserCheck}
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h2 className="font-semibold text-navy-900">Your Enrolled Courses</h2>
              <Link
                to="/student/courses"
                className="text-xs font-medium text-navy-700 hover:underline"
              >
                Explore all courses
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {myCourses.map((course) => (
                <div key={course._id || course} className="px-5 py-4 flex items-center justify-between gap-4">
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
              ))}
              {myCourses.length === 0 && (
                <p className="px-5 py-8 text-sm text-slate-500 text-center">
                  No enrolled courses found on your student record.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
