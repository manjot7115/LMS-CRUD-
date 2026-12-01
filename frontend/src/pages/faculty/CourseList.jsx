import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import DetailModal from '../../components/common/DetailModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';

export default function CourseList() {
  const { user } = useAuth();
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await courseApi.getAll();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const isOwner = (course) => {
    const facultyId = course.faculty?._id || course.faculty;
    return Boolean(user?._id && facultyId && facultyId === user._id);
  };

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      if (onlyMine && !isOwner(course)) return false;
      if (semesterFilter && String(course.semester) !== semesterFilter) return false;
      if (!q) return true;
      return (
        course.courseName?.toLowerCase().includes(q) ||
        course.courseCode?.toLowerCase().includes(q) ||
        course.department?.toLowerCase().includes(q) ||
        course.faculty?.name?.toLowerCase().includes(q)
      );
    });
  }, [courses, search, semesterFilter, onlyMine, user]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await courseApi.remove(deleteTarget._id);
      setCourses((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      setSuccess(`Course "${deleteTarget.courseName}" deleted successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete course.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Courses</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse all courses. You can edit or delete courses you created.
          </p>
        </div>
        <Link
          to="/courses/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Course
        </Link>
      </div>

      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by course name, code, department, or faculty..."
        />
        <select
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <option key={sem} value={String(sem)}>
              Semester {sem}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 px-3 py-2 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
            className="rounded border-slate-300 text-navy-800 focus:ring-navy-700"
          />
          My Courses Only
        </label>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading courses..." />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="Try adjusting your search filters or create a new course."
          action={
            <Link
              to="/courses/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800"
            >
              <Plus className="w-4 h-4" />
              Create Course
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Course Name</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Semester</th>
                  <th className="px-5 py-3.5">Instructor</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredCourses.map((course) => {
                  const mine = isOwner(course);
                  return (
                    <tr key={course._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {course.courseCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{course.courseName}</p>
                        <p className="text-xs text-slate-500 truncate max-w-xs">
                          {course.description}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{course.department}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="blue">Sem {course.semester}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-slate-700">
                          {course.faculty?.name || 'Unassigned'}
                        </span>
                        {mine && (
                          <Badge variant="navy" className="ml-2">
                            Yours
                          </Badge>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCourse(course)}
                            className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {mine && (
                            <>
                              <Link
                                to={`/courses/${course._id}/edit`}
                                className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                                title="Edit course"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(course)}
                                className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete course"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal
        isOpen={Boolean(selectedCourse)}
        title={selectedCourse?.courseName || 'Course Details'}
        onClose={() => setSelectedCourse(null)}
      >
        {selectedCourse && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Course Code</p>
                <p className="mt-1 font-semibold text-navy-900">{selectedCourse.courseCode}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Semester</p>
                <p className="mt-1 text-slate-900">Semester {selectedCourse.semester}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Department</p>
                <p className="mt-1 text-slate-900">{selectedCourse.department}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Faculty</p>
                <p className="mt-1 text-slate-900">
                  {selectedCourse.faculty?.name || 'Unassigned'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Description</p>
              <p className="mt-1 text-slate-700 leading-relaxed">{selectedCourse.description}</p>
            </div>
          </div>
        )}
      </DetailModal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteTarget?.courseName}" (${deleteTarget?.courseCode})? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
