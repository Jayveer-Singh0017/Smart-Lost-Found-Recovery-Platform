import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';
import { AuditLogDto } from '../types';
import { EmptyState } from '../components/EmptyState';
import { ArrowLeft, History } from 'lucide-react';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAuditLogs(0, 50)
      .then((p) => setLogs(p.content))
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
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Audit Logs</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Chronological record of authentication, report activity, claim decisions, and admin actions.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={History}
          title="No audit records"
          description="System events will be recorded here as users interact with the platform."
        />
      ) : (
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Performed By</th>
                  <th className="py-3 px-4">Details</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold">
                      <span className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#172554] border border-[#E2E8F0]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#64748B]">
                      {log.entityName} #{log.entityId}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{log.performedBy}</td>
                    <td className="py-3 px-4 max-w-sm truncate text-[#64748B]">{log.details}</td>
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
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
