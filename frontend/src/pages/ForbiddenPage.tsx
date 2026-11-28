import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';

export const ForbiddenPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center text-[#0F172A]">
      <div className="w-14 h-14 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mb-5">
        <ShieldAlert className="w-7 h-7 stroke-[1.8]" />
      </div>
      <h1 className="text-3xl font-bold text-[#0F172A] tracking-tight">403 - Access Denied</h1>
      <p className="mt-2 text-sm text-[#64748B] max-w-md">
        You do not have administrative privileges to access this resource. Role-based authorization is enforced on the server.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="px-4 py-2 text-sm font-medium text-white bg-[#172554] hover:bg-[#1E3A8A] rounded-lg transition-colors flex items-center gap-1.5"
        >
          <Home className="w-4 h-4" /> Go to Home
        </Link>
        <Link
          to="/dashboard"
          className="px-4 py-2 text-sm font-medium text-[#334155] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] transition-colors"
        >
          My Dashboard
        </Link>
      </div>
    </div>
  );
};
