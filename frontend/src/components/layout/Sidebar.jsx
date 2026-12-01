import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  UserCircle,
  Users,
  X,
  School,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FACULTY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/students', label: 'Students', icon: GraduationCap },
  { to: '/faculty', label: 'Faculty', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

const STUDENT_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/record', label: 'Academic Record', icon: GraduationCap },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export default function Sidebar({ isOpen, onClose }) {
  const { role } = useAuth();
  const navItems = role === 'faculty' ? FACULTY_NAV : STUDENT_NAV;

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-sky-500/20 text-white border border-sky-400/30'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-white w-64">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
            <School className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight block leading-none">
              College LMS
            </span>
            <span className="text-[11px] text-sky-300/80 uppercase tracking-wider">
              {role === 'faculty' ? 'Faculty Portal' : 'Student Portal'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose} className={linkClasses}>
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-white/10 text-xs text-slate-400">
        College Learning Management
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative z-50 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
