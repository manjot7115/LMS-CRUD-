import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { courseApi, studentApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import DetailModal from '../../components/common/DetailModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';

export default function MyCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [onlyEnrolled, setOnlyEnrolled] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [coursesData, studentRes] = await Promise.all([
          courseApi.getAll(),
          user?._id ? studentApi.getById(user._id) : Promise.resolve(null),
        ]);
        if (!active) return;
        setCourses(Array.isArray(coursesData) ? coursesData : []);
        const enrolled = studentRes?.student?.course || user?.course || [];
        setEnrolledIds(new Set(enrolled.map((c) => c._id || c)));
      } catch (err) {
        if (active) setError(err.message || 'Failed to load courses.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (onlyEnrolled && !enrolledIds.has(c._id)) return false;
      if (semesterFilter && String(c.semester) !== semesterFilter) return false;
      if (!q) return true;
      return (
        c.courseName?.toLowerCase().includes(q) ||
        c.courseCode?.toLowerCase().includes(q) ||
        c.department?.toLowerCase().includes(q) ||
        c.faculty?.name?.toLowerCase().includes(q)
      );
    });
  }, [courses, enrolledIds, onlyEnrolled, semesterFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">My Courses</h1>
        <p className="text-sm text-slate-500 mt-1">
          View your enrolled courses and browse the full college course catalog.
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search courses by name, code, department, or instructor..."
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
            checked={onlyEnrolled}
            onChange={(e) => setOnlyEnrolled(e.target.checked)}
            className="rounded border-slate-300 text-navy-800"
          />
          Enrolled Only ({enrolledIds.size})
        </label>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading courses..." />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="No courses matched your current search or filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => {
            const enrolled = enrolledIds.has(course._id);
            return (
              <div
                key={course._id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-sm transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                      {course.courseCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {enrolled && <Badge variant="green">Enrolled</Badge>}
                      <Badge variant="blue">Sem {course.semester}</Badge>
                    </div>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">
                    {course.courseName}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="truncate">
                    {course.department} • {course.faculty?.name || 'Faculty TBA'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(course)}
                    className="inline-flex items-center gap-1 text-navy-700 font-medium hover:underline shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </button>
                </div>
              </div>
            );
          })}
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
                <p className="text-xs font-medium text-slate-500 uppercase">Instructor</p>
                <p className="mt-1 text-slate-900">
                  {selectedCourse.faculty?.name || 'Not assigned'}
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
    </div>
  );
}
