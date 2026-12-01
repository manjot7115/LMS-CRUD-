export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder = '',
  disabled = false,
  hint,
  min,
  max,
  maxLength,
  as = 'input',
  options = [],
  rows = 3,
}) {
  const baseClass = `w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-700 disabled:bg-slate-100 disabled:text-slate-500 ${
    error ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-300'
  }`;

  return (
    <div>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {as === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={baseClass}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          maxLength={maxLength}
          className={baseClass}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          maxLength={maxLength}
          className={baseClass}
        />
      )}

      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
