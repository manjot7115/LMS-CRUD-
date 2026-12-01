const VARIANTS = {
  navy: 'bg-navy-900/10 text-navy-800 border-navy-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function getStatusVariant(status) {
  switch (status) {
    case 'Active':
      return 'green';
    case 'Pending':
      return 'amber';
    case 'Inactive':
      return 'red';
    case 'faculty':
      return 'navy';
    case 'student':
      return 'blue';
    default:
      return 'slate';
  }
}

export default function Badge({ children, variant = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        VARIANTS[variant] || VARIANTS.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}
