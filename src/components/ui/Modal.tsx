import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-xl',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-[4px] vk-fade-in no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`vk-modal w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden text-[#FBF9E4]`}
      >
        <div className="px-6 sm:px-8 pt-6 pb-4 border-b vk-divider flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="text-[22px] font-normal tracking-[-0.01em] text-[#FBF9E4] leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[13px] italic text-[#FBF9E4]/65 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#FBF9E4]/70 hover:text-[#FBF9E4] hover:bg-[#5B88B2]/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
        </div>
        <div className="px-6 sm:px-8 py-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
