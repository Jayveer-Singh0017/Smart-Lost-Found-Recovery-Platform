import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';
import { ClaimResponse } from '../types';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const AdminClaimsPage: React.FC = () => {
  const [claims, setClaims] = useState<ClaimResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAllClaims(0, 30)
      .then((p) => setClaims(p.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <div>
        <Link
          to="/admin"
          className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5 mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Claims Oversight</h1>
        <p className="text-sm text-[#64748B] mt-1">Review all active, approved, and rejected claims across the platform.</p>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        </div>
      ) : claims.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No claims found"
          description="There are currently no claims submitted."
        />
      ) : (
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Claim ID</th>
                  <th className="py-3 px-4">Item Report</th>
                  <th className="py-3 px-4">Claimant</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Proof Summary</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
                {claims.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4 font-semibold">#{c.id}</td>
                    <td className="py-3 px-4">
                      <Link
                        to={`/items/${c.itemReportId}`}
                        className="font-medium text-[#3B82F6] hover:underline line-clamp-1"
                      >
                        {c.itemTitle}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#334155]">{c.claimantName}</td>
                    <td className="py-3 px-4">
                      <Badge status={c.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-[#64748B]">
                      {c.proofDescription}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
