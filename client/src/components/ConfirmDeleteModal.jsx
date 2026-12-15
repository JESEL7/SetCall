import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2 } from 'lucide-react';

export default function ConfirmDeleteModal({
  isOpen,
  title = 'Delete Call Sheet',
  message = 'Are you sure you want to delete this? This action cannot be undone.',
  confirmLabel = 'Delete',
  loading = false,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal w-full max-w-[290px] overflow-hidden rounded-[22px] border border-slate-200/80 bg-white text-center shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
      >
        <div className="px-6 pb-5 pt-6">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-500/10 text-rose-600">
            <Trash2 className="h-5 w-5" />
          </div>

          <h3
            id="confirm-delete-title"
            className="mt-3.5 text-[15px] font-semibold tracking-tight text-[#141414]"
          >
            {title}
          </h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">
            {message}
          </p>
        </div>

        {/* Hairline-divided iOS action row */}
        <div className="grid grid-cols-2 divide-x divide-slate-200/80 border-t border-slate-200/80">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="cursor-pointer py-3.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100/80 active:bg-slate-200/60 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="cursor-pointer py-3.5 text-[13px] font-semibold text-rose-600 transition-colors hover:bg-rose-50/80 active:bg-rose-100/70 disabled:opacity-50"
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
