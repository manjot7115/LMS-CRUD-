import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Edit2, Eye, GraduationCap, Trash2, UserPlus } from 'lucide-react';
import { studentApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge, { getStatusVariant } from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import DetailModal from '../../components/common/DetailModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';

export default function StudentList() {
  const location = useLocation();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadStudents = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentApi.getAll();
        if (active) setStudents(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load students.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStudents();
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter && s.status !== statusFilter) return false;
      if (semesterFilter && String(s.semester) !== semesterFilter) return false;
      if (!q) return true;
      return (
        s.name?.toLowerCase().includes(q) ||
        s.studentId?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q)
      );
    });
  }, [students, search, statusFilter, semesterFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const res = await studentApi.remove(deleteTarget._id);
      setStudents((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      setSuccess(res?.message || `Student ${deleteTarget.name} deleted successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete student.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Students</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage enrolled students, course assignments, and academic records.
          </p>
        </div>
        <Link
          to="/students/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Add Student
        </Link>
      </div>

      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, student ID, email, or department..."
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Pending">Pending</option>
        </select>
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
      </div>

      {loading ? (
        <LoadingSpinner label="Loading students..." />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No students found"
          description="Try adjusting your filters or add a new student record."
          action={
            <Link
              to="/students/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 text-white text-sm font-medium rounded-lg hover:bg-navy-800"
            >
              <UserPlus className="w-4 h-4" />
              Add Student
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Student ID</th>
                  <th className="px-5 py-3.5">Name & Email</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Semester</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-navy-900">
                      {student.studentId}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{student.department}</td>
                    <td className="px-5 py-3.5">Sem {student.semester}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={getStatusVariant(student.status)}>{student.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                          title="View student"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/students/${student._id}/edit`}
                          className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Edit student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(student)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal
        isOpen={Boolean(selectedStudent)}
        title={selectedStudent?.name || 'Student Details'}
        onClose={() => setSelectedStudent(null)}
      >
        {selectedStudent && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Student ID</p>
                <p className="mt-1 font-semibold text-navy-900">{selectedStudent.studentId}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Status</p>
                <div className="mt-1">
                  <Badge variant={getStatusVariant(selectedStudent.status)}>
                    {selectedStudent.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
                <p className="mt-1 text-slate-900 break-all">{selectedStudent.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Phone</p>
                <p className="mt-1 text-slate-900">{selectedStudent.phone_no}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Department</p>
                <p className="mt-1 text-slate-900">{selectedStudent.department}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Semester</p>
                <p className="mt-1 text-slate-900">Semester {selectedStudent.semester}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Gender</p>
                <p className="mt-1 text-slate-900">{selectedStudent.gender}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Admission Date</p>
                <p className="mt-1 text-slate-900">
                  {selectedStudent.admissionDate
                    ? new Date(selectedStudent.admissionDate).toLocaleDateString()
                    : '-'}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Address</p>
              <p className="mt-1 text-slate-800">
                {[
                  selectedStudent.adress?.city,
                  selectedStudent.adress?.state,
                  selectedStudent.adress?.pincode,
                ]
                  .filter(Boolean)
                  .join(', ') || 'Not provided'}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Enrolled Courses</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedStudent.course?.length ? (
                  selectedStudent.course.map((c) => (
                    <Badge key={c._id || c} variant="blue">
                      {c.courseCode ? `${c.courseCode} - ${c.courseName}` : c}
                    </Badge>
                  ))
                ) : (
                  <span className="text-slate-500">None</span>
                )}
              </div>
            </div>
          </div>
        )}
      </DetailModal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Student"
        message={`Are you sure you want to delete student "${deleteTarget?.name}" (${deleteTarget?.studentId})?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
