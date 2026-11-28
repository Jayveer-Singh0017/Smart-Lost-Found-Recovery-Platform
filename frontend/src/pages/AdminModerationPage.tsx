import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';
import { ModerationReportDto } from '../types';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { CheckCircle2, ArrowLeft, ExternalLink, Flag } from 'lucide-react';

export const AdminModerationPage: React.FC = () => {
  const [reports, setReports] = useState<ModerationReportDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<'PENDING' | 'ACTIONED' | 'DISMISSED' | ''>('PENDING');
  const [loading, setLoading] = useState(true);
  const [actionNotes, setActionNotes] = useState('');
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<'APPROVE_ITEM' | 'REJECT_ITEM' | 'DISMISS_REPORT' | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [processingAction, setProcessingAction] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const paged = await adminService.getModerationQueue(statusFilter || undefined, 0, 20);
      setReports(paged.content);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const initiateAction = (reportId: number, action: 'APPROVE_ITEM' | 'REJECT_ITEM' | 'DISMISS_REPORT') => {
    setSelectedReportId(reportId);
    setActionType(action);
    setActionNotes('');
    setActionModalOpen(true);
  };

  const executeAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportId || !actionType) return;
    try {
      setProcessingAction(true);
      await adminService.takeModerationAction(selectedReportId, actionType, actionNotes.trim() || undefined);
      setActionModalOpen(false);
      setSelectedReportId(null);
      setActionType(null);
      setActionNotes('');
      await fetchReports();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to execute moderation action');
    } finally {
      setProcessingAction(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <div>
        <Link
          to="/admin"
          className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5 mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Moderation Queue</h1>
        <p className="text-sm text-[#64748B] mt-1">Review listings flagged by users.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-[#E2E8F0] gap-6 text-sm font-medium">
        {(['PENDING', 'ACTIONED', 'DISMISSED', ''] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`pb-3 border-b-2 transition-colors cursor-pointer ${
              statusFilter === s
                ? 'border-[#172554] text-[#172554] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {s === '' ? 'All Reports' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Moderation queue clear"
          description="There are no flagged items in this filter category."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div
              key={r.id}
              className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#64748B]">Flag #{r.id}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                        r.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : r.status === 'ACTIONED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-[#64748B] border border-[#E2E8F0]'
                      }`}
                    >
                      {r.status}
                    </span>
                    <Badge type={r.itemType} size="sm" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{r.itemTitle}</h3>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    Flagged by <strong className="text-[#0F172A]">{r.reporterName}</strong> on{' '}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <Link
                  to={`/items/${r.itemReportId}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#3B82F6] hover:text-[#2563EB]"
                >
                  Inspect listing <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-xs space-y-1">
                <div className="font-semibold text-rose-700 flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 text-rose-600" />
                  <span>Reason: {r.reason}</span>
                </div>
                {r.details && <p className="text-[#64748B] mt-1">{r.details}</p>}
              </div>

              {r.status === 'PENDING' && (
                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => initiateAction(r.id, 'APPROVE_ITEM')}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Keep Approved
                  </button>

                  <button
                    onClick={() => initiateAction(r.id, 'REJECT_ITEM')}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Remove Listing
                  </button>

                  <button
                    onClick={() => initiateAction(r.id, 'DISMISS_REPORT')}
                    className="px-3.5 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] font-medium text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Dismiss Flag
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Action Modal */}
      <Modal
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title={
          actionType === 'APPROVE_ITEM'
            ? 'Confirm Listing Approval'
            : actionType === 'REJECT_ITEM'
            ? 'Confirm Listing Removal'
            : 'Dismiss Flag Report'
        }
      >
        <form onSubmit={executeAction} className="space-y-4 text-[#0F172A]">
          <p className="text-xs text-[#64748B]">
            {actionType === 'APPROVE_ITEM' &&
              'The listing will remain active and public on the platform.'}
            {actionType === 'REJECT_ITEM' &&
              'The listing will be immediately unlisted and rejected.'}
            {actionType === 'DISMISS_REPORT' &&
              'The flag report will be dismissed with no change to the listing.'}
          </p>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Moderation Notes (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Provide reason or context for audit logging..."
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
              className="saas-input"
            />
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setActionModalOpen(false)}
              className="flex-1 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processingAction}
              className={`flex-1 py-2 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer ${
                actionType === 'APPROVE_ITEM'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : actionType === 'REJECT_ITEM'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-[#172554] hover:bg-[#1E3A8A]'
              }`}
            >
              {processingAction ? 'Processing...' : 'Confirm Decision'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
