import React from 'react';
import { Check, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'ok' | 'warn';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] no-print vk-fade-in px-4 max-w-[92vw]">
      <div
        role="status"
        className="flex items-center gap-3 px-5 py-3 rounded-full border border-[#FBF9E4]/25 bg-[#122C4F]/95 backdrop-blur-xl shadow-[0_14px_34px_rgba(0,0,0,0.38)] text-[#FBF9E4] text-[14px]"
      >
        <span className="w-6 h-6 rounded-full bg-[#FBF9E4]/15 flex items-center justify-center shrink-0">
          {toast.tone === 'ok' ? (
            <Check className="w-3.5 h-3.5 text-[#FBF9E4]" strokeWidth={1.7} />
          ) : (
            <Info className="w-3.5 h-3.5 text-[#FBF9E4]" strokeWidth={1.7} />
          )}
        </span>
        <span className="truncate">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación"
          className="text-[#FBF9E4]/60 hover:text-[#FBF9E4] cursor-pointer ml-1 shrink-0"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
