import React, { useEffect } from 'react';
import { X, AlertCircle, CheckCircle2, Info, AlertTriangle, Inbox } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'success' | 'info' | 'warning' | 'error';
}

export function BrandMark({
  compact = false,
  technical = false,
}: {
  compact?: boolean;
  technical?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="4"
          fill={technical ? '#172B45' : '#2563EB'}
        />
        <path
          d="M7.5 16.5V7.5L13.5 16.5V7.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M16.5 7.5V16.5"
          stroke={technical ? '#5EEAD4' : '#BFDBFE'}
          strokeWidth="2"
          strokeLinecap="square"
        />
      </svg>
      <span
        className={`font-semibold tracking-tight text-[#172B45] whitespace-nowrap shrink-0 ${
          technical ? 'font-mono text-sm tracking-tight' : compact ? 'text-[15px]' : 'text-[16px]'
        }`}
        style={technical ? undefined : { fontFamily: 'var(--font-display)' }}
      >
        {technical ? 'DEDSEC CONSOLE' : 'NMIET CONNECT'}
      </span>
    </span>
  );
}

export function MetricBlock({
  label,
  value,
  meta,
  tone = 'default',
  mono = false,
}: {
  label: string;
  value: string | number;
  meta?: string;
  tone?: 'default' | 'accent' | 'teal' | 'success' | 'warning' | 'error';
  mono?: boolean;
}) {
  const metaTone =
    tone === 'success'
      ? 'text-[#16A34A]'
      : tone === 'warning'
      ? 'text-[#D97706]'
      : tone === 'error'
      ? 'text-[#DC2626]'
      : tone === 'teal'
      ? 'text-[#0F766E]'
      : tone === 'accent'
      ? 'text-[#2563EB]'
      : 'text-[#64748B]';

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg px-5 py-4 flex flex-col justify-between min-w-0">
      <div className="text-[12.5px] font-medium text-[#64748B] truncate">{label}</div>
      <div
        className={`mt-2 text-[26px] leading-tight font-semibold tracking-tight text-[#172B45] tabular-nums ${
          mono ? 'font-mono text-[23px]' : ''
        }`}
        style={mono ? undefined : { fontFamily: 'var(--font-display)' }}
      >
        {value}
      </div>
      {meta ? (
        <div className={`mt-1.5 text-[12px] font-medium tabular-nums truncate ${metaTone}`}>
          {meta}
        </div>
      ) : null}
    </div>
  );
}

export function StatusText({
  label,
  tone,
  showDot = false,
}: {
  label: string;
  tone: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'teal';
  showDot?: boolean;
}) {
  const colorMap = {
    success: 'text-[#16A34A]',
    warning: 'text-[#D97706]',
    error: 'text-[#DC2626]',
    info: 'text-[#2563EB]',
    teal: 'text-[#0F766E]',
    neutral: 'text-[#64748B]',
  };
  const dotMap = {
    success: 'bg-[#16A34A]',
    warning: 'bg-[#D97706]',
    error: 'bg-[#DC2626]',
    info: 'bg-[#2563EB]',
    teal: 'bg-[#0F766E]',
    neutral: 'bg-[#94A3B8]',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${colorMap[tone]}`}>
      {showDot ? <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotMap[tone]}`} aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 p-1 bg-[#F1F5F9] rounded-md border border-[#E2E8F0] max-w-full overflow-x-auto"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 text-[12.5px] font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              active
                ? 'bg-white text-[#172B45] shadow-[0_1px_2px_rgba(23,43,69,0.06)]'
                : 'text-[#64748B] hover:text-[#172B45]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
  noPadding = false,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}) {
  return (
    <section className={`bg-white border border-[#E2E8F0] rounded-lg min-w-0 ${className}`}>
      {(title || action) ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EEF2F6]">
          <div className="min-w-0">
            {title ? (
              <h3 className="text-[15px] font-semibold text-[#172B45] leading-snug">{title}</h3>
            ) : null}
            {subtitle ? (
              <p className="text-[12.5px] text-[#64748B] mt-0.5 leading-snug">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="flex items-center gap-2 shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  mono = false,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
      <div className="min-w-0">
        <h1
          className={`text-[24px] leading-tight font-semibold text-[#172B45] ${
            mono ? 'font-mono text-[21px] tracking-tight' : ''
          }`}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-[13.5px] text-[#64748B] max-w-2xl">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-12 px-6 text-center">
      <div className="mx-auto w-10 h-10 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#64748B]">
        <Inbox className="w-4 h-4" />
      </div>
      <h4 className="mt-3 text-[14px] font-semibold text-[#172B45]">{title}</h4>
      <p className="mt-1 text-[13px] text-[#64748B] max-w-sm mx-auto">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center px-3.5 py-2 text-[12.5px] font-medium text-[#172B45] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-y divide-[#EEF2F6]" aria-label="Loading records">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-5 py-3.5 flex items-center gap-4 animate-pulse">
          <div className="h-3.5 w-32 bg-[#E2E8F0] rounded" />
          <div className="h-3.5 flex-1 bg-[#F1F5F9] rounded" />
          <div className="h-3.5 w-20 bg-[#E2E8F0] rounded" />
        </div>
      ))}
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B45]/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${maxWidth} bg-white border border-[#E2E8F0] rounded-lg shadow-[0_20px_50px_rgba(23,43,69,0.18)] overflow-hidden`}>
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#EEF2F6]">
          <div className="min-w-0">
            <h2 id="modal-title" className="text-[16px] font-semibold text-[#172B45]">
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[13px] text-[#64748B]">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 -m-1 text-[#64748B] hover:text-[#172B45] rounded hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-4 max-h-[70vh] overflow-y-auto thin-scroll">{children}</div>
        {footer ? (
          <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-[13px] font-medium text-[#172B45] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-2 text-[13px] font-medium text-white rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              destructive
                ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-[#475569]">{message}</p>
    </Modal>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'warning'
            ? AlertTriangle
            : t.tone === 'error'
            ? AlertCircle
            : Info;
        const iconClass =
          t.tone === 'success'
            ? 'text-[#16A34A]'
            : t.tone === 'warning'
            ? 'text-[#D97706]'
            : t.tone === 'error'
            ? 'text-[#DC2626]'
            : 'text-[#2563EB]';

        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-white border border-[#E2E8F0] rounded-lg shadow-[0_8px_24px_rgba(23,43,69,0.12)] px-4 py-3 flex items-start gap-3"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconClass}`} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-[#172B45] leading-snug">{t.title}</div>
              {t.description ? (
                <div className="text-[12px] text-[#64748B] mt-0.5 leading-snug">{t.description}</div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-[#94A3B8] hover:text-[#172B45] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function DataTableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-auto thin-scroll">
      <table className="w-full text-left border-collapse text-[13px]">{children}</table>
    </div>
  );
}

export function Th({
  children,
  align = 'left',
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
}) {
  return (
    <th
      className={`px-4 py-2.5 text-[11.5px] font-semibold text-[#64748B] border-b border-[#E2E8F0] bg-[#F8FAFC] whitespace-nowrap ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = 'left',
  className = '',
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  return (
    <td
      className={`px-4 py-3 border-b border-[#EEF2F6] text-[#172B45] align-middle ${
        align === 'right' ? 'text-right tabular-nums' : 'text-left'
      } ${className}`}
    >
      {children}
    </td>
  );
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  title,
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'teal' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  const variants = {
    primary: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white border border-transparent',
    teal: 'bg-[#0F766E] hover:bg-[#115E59] text-white border border-transparent',
    secondary: 'bg-white hover:bg-[#F8FAFC] text-[#172B45] border border-[#CBD5E1]',
    danger: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-transparent',
    ghost: 'bg-transparent hover:bg-[#F1F5F9] text-[#475569] hover:text-[#172B45] border border-transparent',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-[12.5px] min-h-[34px]',
    md: 'px-4 py-2 text-[13px] min-h-[38px]',
  };
  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}
