import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const STYLES = {
  success: {
    wrapper: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle2,
  },
  error: {
    wrapper: 'bg-red-50 border-red-200 text-red-800',
    Icon: AlertCircle,
  },
  warning: {
    wrapper: 'bg-amber-50 border-amber-200 text-amber-800',
    Icon: AlertTriangle,
  },
  info: {
    wrapper: 'bg-sky-50 border-sky-200 text-sky-800',
    Icon: Info,
  },
};

export default function Alert({ type = 'info', message, onClose, className = '' }) {
  if (!message) return null;
  const { wrapper, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${wrapper} ${className}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <p className="flex-1 leading-relaxed">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 rounded hover:bg-black/5 transition-colors"
          aria-label="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
