import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md',
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  }[maxWidth];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4 text-center">
        <div
          className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[2px] transition-opacity"
          onClick={onClose}
        />

        <div
          className={`relative w-full ${maxWidthClasses} transform overflow-hidden rounded-lg bg-white p-6 text-left shadow-elevated transition-all border border-[#E2E8F0] my-8`}
        >
          <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E8F0] mb-5">
            <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
            <button
              onClick={onClose}
              className="text-[#64748B] hover:text-[#0F172A] transition-colors p-1 rounded-md hover:bg-[#F8FAFC] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[#0F172A]">{children}</div>
        </div>
      </div>
    </div>
  );
};
