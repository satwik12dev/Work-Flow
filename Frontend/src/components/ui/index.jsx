import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, X } from 'lucide-react';

/**
 * Bold, solid Navy & White button component with smooth micro-transitions.
 */
export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 ease-out active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none cursor-pointer';

  const variants = {
    primary: 'bg-[#0B1F3A] text-white hover:bg-[#13315C] shadow-xs',
    secondary: 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 hover:border-slate-400',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
    outlineDanger: 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-sm px-5 py-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
};

/**
 * Semantic status & priority badges (strictly Navy/Blue/Emerald/Amber/Red/Slate — zero purple).
 */
const BADGE_STYLES = {
  // Roles
  ADMIN: 'bg-[#0B1F3A] text-white',
  MANAGER: 'bg-blue-100 text-blue-900 border border-blue-200',
  EMPLOYEE: 'bg-slate-100 text-slate-700 border border-slate-200',
  MEMBER: 'bg-slate-100 text-slate-700 border border-slate-200',

  // Project & Task Statuses
  PLANNING: 'bg-slate-100 text-slate-700 border border-slate-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  ON_HOLD: 'bg-amber-50 text-amber-800 border border-amber-200',
  COMPLETED: 'bg-[#0B1F3A] text-white',
  CANCELLED: 'bg-red-50 text-red-700 border border-red-200',

  TODO: 'bg-slate-100 text-slate-700 border border-slate-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-800 border border-blue-200',
  IN_REVIEW: 'bg-amber-50 text-amber-800 border border-amber-200',
  DONE: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  BLOCKED: 'bg-red-50 text-red-700 border border-red-200',

  // Priorities
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-sky-50 text-sky-800 border border-sky-200',
  HIGH: 'bg-amber-50 text-amber-800 border border-amber-200',
  URGENT: 'bg-red-600 text-white',
};

export const Badge = ({ value, className = '' }) => {
  const style = BADGE_STYLES[value] || 'bg-slate-100 text-slate-700';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold tracking-tight whitespace-nowrap transition-colors duration-150 ${style} ${className}`}
    >
      {String(value || '').replace(/_/g, ' ')}
    </span>
  );
};

/**
 * Crisp white modal with backdrop fade, Escape-key close, scroll lock, and pop transition.
 */
export const Modal = ({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full ${maxWidth} max-h-[90vh] flex flex-col bg-white rounded-xl border border-slate-200 shadow-2xl shadow-slate-900/15 animate-modal-pop overflow-hidden my-auto`}
      >
        <div className="shrink-0 flex items-start justify-between gap-3 px-6 py-4 border-b border-slate-100">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-slate-900 truncate">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 break-words">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export const Spinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <Loader2 className="w-7 h-7 text-[#0B1F3A] animate-spin" strokeWidth={2} />
    <p className="text-sm font-medium text-slate-500">{label}</p>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="wf-card p-10 text-center flex flex-col items-center justify-center">
    {Icon && (
      <div className="w-12 h-12 rounded-xl bg-[#F2F6FB] text-[#0B1F3A] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" strokeWidth={1.75} />
      </div>
    )}
    <h3 className="text-base font-bold text-slate-900">{title}</h3>
    {description && <p className="text-sm text-slate-500 mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const InputField = ({ label, error, className = '', ...props }) => (
  <div className={`min-w-0 ${className}`}>
    {label && (
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
    )}
    <input
      className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#0B1F3A]/15 transition-all duration-150 disabled:bg-slate-50 disabled:text-slate-500"
      {...props}
    />
    {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
  </div>
);

export const SelectField = ({ label, children, className = '', ...props }) => (
  <div className={`min-w-0 ${className}`}>
    {label && (
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
    )}
    <select
      className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#0B1F3A]/15 transition-all duration-150 disabled:bg-slate-50 disabled:text-slate-500"
      {...props}
    >
      {children}
    </select>
  </div>
);
