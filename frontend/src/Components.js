import React, { useState } from 'react';

// Layout Components
export const Layout = ({ children, theme, setTheme }) => {
  return (
    <div className="min-h-screen relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {children}
        {theme && setTheme && <ThemeSelector theme={theme} setTheme={setTheme} />}
      </div>
    </div>
  );
};

// Theme Selector Component
export const ThemeSelector = ({ theme, setTheme }) => {
  const [isOpen, setIsOpen] = useState(false);

  const themes = [
    { key: 'theme-ethereal', name: '🌟 Ethereal Gradient', preview: 'linear-gradient(135deg, #667eea, #764ba2)' },
    { key: 'theme-cosmic', name: '🌌 Cosmic Night', preview: 'linear-gradient(135deg, #1e3c72, #2a5298)' },
    { key: 'theme-professional', name: '💼 Professional', preview: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)' },
    { key: 'theme-dark-ethereal', name: '🌙 Dark Ethereal', preview: 'linear-gradient(135deg, #1a1a2e, #16213e)' },
    { key: 'theme-midnight', name: '🌃 Midnight', preview: 'linear-gradient(135deg, #0c0c0c, #1a1a2e)' }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:shadow-xl transition-all"
          title="Change Theme"
        >
          🎨
        </button>
        
        {isOpen && (
          <div className="absolute bottom-14 right-0 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 min-w-60">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Choose Theme</h3>
            <div className="space-y-2">
              {themes.map((themeOption) => (
                <button
                  key={themeOption.key}
                  onClick={() => {
                    setTheme(themeOption.key);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors ${
                    theme === themeOption.key ? 'bg-purple-50 border border-purple-200' : ''
                  }`}
                >
                  <div 
                    className="w-6 h-6 rounded-full border border-gray-200"
                    style={{ background: themeOption.preview }}
                  />
                  <span className="text-sm font-medium text-gray-700">{themeOption.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Header = ({ title, subtitle, actions }) => {
  return (
    <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
        {actions && <div className="flex gap-3">{actions}</div>}
      </div>
    </div>
  );
};

// Navigation Component
export const Navigation = ({ activeTab, onTabChange, user, onLogout }) => {
  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { key: 'tasks', label: 'Tasks', icon: TaskIcon },
    { key: 'projects', label: 'Projects', icon: ProjectIcon }
  ];

  return (
    <nav className="bg-white rounded-2xl p-4 mb-6 shadow-sm border border-gray-100">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                onClick={() => onTabChange(item.key)}
                className={`nav-item ${
                  activeTab === item.key ? 'nav-item-active' : 'nav-item-inactive'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-purple-600">{user?.name}</span>
          </div>
          <button
            onClick={onLogout}
            className="nav-item nav-item-inactive hover:bg-red-50 hover:text-red-600"
          >
            <div className="flex items-center gap-2">
              <LogoutIcon size={16} />
              <span>Logout</span>
            </div>
          </button>
        </div>
      </div>
    </nav>
  );
};

// Modal Component
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className={`modal-content ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Form Components
export const FormField = ({ label, error, children, required }) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export const Input = ({ placeholder, value, onChange, type = 'text', ...props }) => {
  return (
    <input
      type={type}
      className="form-input"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    />
  );
};

export const Textarea = ({ placeholder, value, onChange, rows = 3, ...props }) => {
  return (
    <textarea
      className="form-input resize-none"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      {...props}
    />
  );
};

export const Select = ({ value, onChange, options, placeholder, ...props }) => {
  return (
    <select
      className="form-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

// Button Components
export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  loading = false,
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2';
  
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700'
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <div className="spinner" />}
      {children}
    </button>
  );
};

// Loading Component
export const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`spinner ${sizes[size]} mb-4`} />
      <p className="text-gray-600 text-sm">{text}</p>
    </div>
  );
};

// Badge Components
export const PriorityBadge = ({ priority }) => {
  const classes = {
    low: 'priority-low',
    medium: 'priority-medium',
    high: 'priority-high'
  };

  return (
    <span className={classes[priority]}>
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const classes = {
    todo: 'status-todo',
    in_progress: 'status-in-progress',
    completed: 'status-completed'
  };

  const labels = {
    todo: 'To Do',
    in_progress: 'In Progress',
    completed: 'Completed'
  };

  return (
    <span className={classes[status]}>
      {labels[status]}
    </span>
  );
};

// Stats Card Component
export const StatsCard = ({ title, value, icon: Icon, variant = 'default', onClick }) => {
  const variants = {
    default: 'stats-card-total',
    completed: 'stats-card-completed',
    in_progress: 'stats-card-in-progress',
    todo: 'stats-card-todo',
    overdue: 'stats-card-overdue',
    projects: 'stats-card-projects'
  };

  return (
    <div className={`stats-card ${variants[variant]}`} onClick={onClick}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium opacity-90">{title}</h3>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        {Icon && <Icon size={32} className="opacity-80" />}
      </div>
    </div>
  );
};

// Empty State Component
export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
      {Icon && (
        <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Icon size={24} className="text-gray-400" />
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6 max-w-sm mx-auto">{description}</p>
      {action}
    </div>
  );
};

// Date Formatter
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Icon Components (Simple SVG Icons)
export const DashboardIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
  </svg>
);

export const TaskIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
  </svg>
);

export const ProjectIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19,3H5C3.9,3 3,3.9 3,5V19C3,20.1 3.9,21 5,21H19C20.1,21 21,20.1 21,19V5C21,3.9 20.1,3 19,3M19,19H5V5H19V19M17,12H15V17H17V12M13,7H11V17H13V7M9,10H7V17H9V10Z"/>
  </svg>
);

export const PlusIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/>
  </svg>
);

export const EditIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"/>
  </svg>
);

export const DeleteIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/>
  </svg>
);

export const CloseIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
  </svg>
);

export const LogoutIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M16,17V14H9V10H16V7L21,12L16,17M14,2A2,2 0 0,1 16,4V6H14V4H5V20H14V18H16V20A2,2 0 0,1 14,22H5A2,2 0 0,1 3,20V4A2,2 0 0,1 5,2H14Z"/>
  </svg>
);

export const CalendarIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19,3H18V1H16V3H8V1H6V3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M19,19H5V8H19V19M5,6V5H19V6H5Z"/>
  </svg>
);

export const ClockIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.7L16.2,16.2Z"/>
  </svg>
);

export const CheckIcon = ({ size = 24, ...props }) => (
  <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
  </svg>
);