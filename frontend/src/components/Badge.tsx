import React from 'react';
import { ItemType, ItemStatus, ClaimStatus } from '../types';

interface BadgeProps {
  type?: ItemType;
  status?: ItemStatus | ClaimStatus | string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ type, status, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  if (type) {
    if (type === 'LOST') {
      return (
        <span className={`inline-flex items-center rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-semibold tracking-wide ${sizeClasses}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
          LOST
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold tracking-wide ${sizeClasses}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
        FOUND
      </span>
    );
  }

  if (status) {
    switch (status) {
      case 'OPEN':
        return (
          <span className={`inline-flex items-center rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-medium ${sizeClasses}`}>
            OPEN
          </span>
        );
      case 'CLAIM_PENDING':
        return (
          <span className={`inline-flex items-center rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-medium ${sizeClasses}`}>
            CLAIM PENDING
          </span>
        );
      case 'RESOLVED':
        return (
          <span className={`inline-flex items-center rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium ${sizeClasses}`}>
            RESOLVED
          </span>
        );
      case 'WITHDRAWN':
        return (
          <span className={`inline-flex items-center rounded-md bg-slate-100 text-slate-600 border border-slate-200 font-medium ${sizeClasses}`}>
            WITHDRAWN
          </span>
        );
      case 'PENDING':
        return (
          <span className={`inline-flex items-center rounded-md bg-amber-50 text-amber-700 border border-amber-200 font-medium ${sizeClasses}`}>
            PENDING REVIEW
          </span>
        );
      case 'APPROVED':
        return (
          <span className={`inline-flex items-center rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium ${sizeClasses}`}>
            APPROVED
          </span>
        );
      case 'REJECTED':
        return (
          <span className={`inline-flex items-center rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-medium ${sizeClasses}`}>
            REJECTED
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center rounded-md bg-slate-100 text-slate-700 border border-[#E2E8F0] font-medium ${sizeClasses}`}>
            {status}
          </span>
        );
    }
  }

  return null;
};
