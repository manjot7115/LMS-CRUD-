import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Edit2, Eye, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { facultyApi } from '../../services/api';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import DetailModal from '../../components/common/DetailModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';

export default function FacultyList() {
  const { user } = useAuth();
  const location = useLocation();
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState(null);

  useEffect(() => {
    let active = true;
    const loadFaculty = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await facultyApi.getAll();
        if (active) setFacultyList(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load faculty directory.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFaculty();
    return () => {
      active = false;
    };
  }, []);

  const departments = useMemo(
    () => [...new Set(facultyList.map((f) => f.department).filter(Boolean))],
    [facultyList]
  );

  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facultyList.filter((f) => {
      if (departmentFilter && f.department !== departmentFilter) return false;
      if (!q) return true;
      return (
        f.name?.toLowerCase().includes(q) ||
        f.employeeId?.toLowerCase().includes(q) ||
        f.email?.toLowerCase().includes(q) ||
        f.department?.toLowerCase().includes(q) ||
        f.specialization?.toLowerCase().includes(q)
      );
    });
  }, [facultyList, search, departmentFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Faculty Directory</h1>
          <p className="text-sm text-slate-500 mt-1">
            View faculty members and register new faculty accounts.
          </p>
        </div>
        <Link
          to="/faculty/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Register Faculty
        </Link>
      </div>

      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <Alert
        type="info"
        message="The backend supports registering new faculty and editing your own profile (PATCH /faculty/me). Editing or deleting other faculty accounts is not supported by the backend API."
      />

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, employee ID, department, or specialization..."
        />
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading faculty directory..." />
      ) : filteredFaculty.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No faculty members found"
          description="Try adjusting your search or register a new faculty member."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Employee ID</th>
                  <th className="px-5 py-3.5">Name & Email</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Specialization</th>
                  <th className="px-5 py-3.5">Experience</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredFaculty.map((member) => {
                  const isSelf = user?._id === member._id;
                  return (
                    <tr key={member._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-navy-900">
                        {member.employeeId}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-900">{member.name}</p>
                          {isSelf && <Badge variant="navy">You</Badge>}
                        </div>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{member.department}</td>
                      <td className="px-5 py-3.5 text-slate-700">{member.specialization}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant="blue">{member.experience} yrs</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedFaculty(member)}
                            className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                            title="View faculty details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isSelf && (
                            <Link
                              to="/profile"
                              className="p-1.5 text-slate-500 hover:text-navy-800 hover:bg-sky-50 rounded-lg transition-colors"
                              title="Edit my profile"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Link>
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
        isOpen={Boolean(selectedFaculty)}
        title={selectedFaculty?.name || 'Faculty Details'}
        onClose={() => setSelectedFaculty(null)}
      >
        {selectedFaculty && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Employee ID</p>
              <p className="mt-1 font-semibold text-navy-900">{selectedFaculty.employeeId}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Experience</p>
              <p className="mt-1 text-slate-900">{selectedFaculty.experience} years</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
              <p className="mt-1 text-slate-900">{selectedFaculty.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Department</p>
              <p className="mt-1 text-slate-900">{selectedFaculty.department}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase">Specialization</p>
              <p className="mt-1 text-slate-900">{selectedFaculty.specialization}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}
