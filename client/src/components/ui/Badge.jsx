import React from 'react';

/**
 * Color-coded Badge component for categories, standards, status, and metadata
 */
export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  icon: Icon,
  ...props
}) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full shrink-0 transition-colors';

  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    navy: 'bg-navy-50 text-navy-800 border border-navy-100 font-semibold',
    saffron: 'bg-saffron-50 text-saffron-600 border border-saffron-100 font-semibold',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    
    // Category-specific styles
    'Electrical Safety': 'bg-amber-50 text-amber-900 border border-amber-200',
    'Food Safety': 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    'Construction Materials': 'bg-slate-100 text-slate-800 border border-slate-300',
    'Toy Safety': 'bg-pink-50 text-pink-800 border border-pink-200',
    'Electronics & CRS': 'bg-indigo-50 text-indigo-800 border border-indigo-200',
    'Textiles & PPE': 'bg-cyan-50 text-cyan-800 border border-cyan-200',
    'Chemicals & Petroleum': 'bg-orange-50 text-orange-800 border border-orange-200',
  };

  const sizes = {
    xs: 'px-2 py-0.5 text-[10px] gap-1',
    sm: 'px-2.5 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2',
  };

  const resolvedVariant = variants[variant] || variants.default;

  return (
    <span className={`${baseStyles} ${resolvedVariant} ${sizes[size] || sizes.md} ${className}`} {...props}>
      {Icon && <Icon className="w-3 h-3 shrink-0" />}
      {children}
    </span>
  );
}
