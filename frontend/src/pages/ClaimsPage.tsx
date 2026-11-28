import React, { useState, useEffect } from 'react';
import { claimService } from '../services/claimService';
import { ClaimResponse } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  User,
  Phone,
  FileCheck2,
  Lock,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

export const ClaimsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'incoming' | 'submitted'>('incoming');
  const [incomingClaims, setIncomingClaims] = useState<ClaimResponse[]>([]);
  const [submittedClaims, setSubmittedClaims] = useState<ClaimResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<ClaimResponse | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [processingReview, setProcessingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const [incoming, submitted] = await Promise.all([
        claimService.getClaimsOnMyItems(0, 30),
        claimService.getMyClaims(0, 30),
      ]);
      setIncomingClaims(incoming.content);
      setSubmittedClaims(submitted.content);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const openReviewModal = (claim: ClaimResponse) => {
    setSelectedClaim(claim);
    setReviewerNotes('');
    setReviewError(null);
    setReviewModalOpen(true);
  };

  const handleReviewDecision = async (approved: boolean) => {
    if (!selectedClaim) return;
    try {
      setProcessingReview(true);
      setReviewError(null);
      await claimService.reviewClaim(selectedClaim.id, {
        approved,
        reviewerNotes: reviewerNotes.trim() || undefined,
      });
      setReviewModalOpen(false);
      await fetchClaims();
    } catch (err: any) {
      setReviewError(err.response?.data?.message || 'Failed to process claim review.');
    } finally {
      setProcessingReview(false);
    }
  };

  const handleWithdrawClaim = async (claimId: number) => {
    if (window.confirm('Are you sure you want to withdraw this claim?')) {
      try {
        await claimService.withdrawClaim(claimId);
        await fetchClaims();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to withdraw claim');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Ownership Claims</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Review incoming claims on your reports or track claims you have submitted.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0]">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`py-3 px-5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'incoming'
              ? 'border-[#172554] text-[#172554]'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <span>Incoming Claims</span>
          <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#334155] text-xs font-semibold border border-[#E2E8F0]">
            {incomingClaims.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('submitted')}
          className={`py-3 px-5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'submitted'
              ? 'border-[#172554] text-[#172554]'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <span>Submitted Claims</span>
          <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#334155] text-xs font-semibold border border-[#E2E8F0]">
            {submittedClaims.length}
          </span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        </div>
      ) : activeTab === 'incoming' ? (
        incomingClaims.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No incoming claims yet"
            description="When another user submits a claim on one of your items, it will appear here for review."
          />
        ) : (
          <div className="space-y-4">
            {incomingClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white rounded-lg border border-[#E2E8F0] shadow-subtle p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#64748B]">Claim #{claim.id}</span>
                      <Badge status={claim.status} size="sm" />
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A]">
                      Claim on &ldquo;{claim.itemTitle}&rdquo;
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mt-0.5">
                      <User className="w-3.5 h-3.5" />
                      <span>Claimant: <strong className="text-[#0F172A]">{claim.claimantName}</strong></span>
                      <span>•</span>
                      <span>Submitted: {new Date(claim.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {claim.status === 'PENDING' && (
                    <button
                      onClick={() => openReviewModal(claim)}
                      className="px-3.5 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Review Claim</span>
                    </button>
                  )}
                </div>

                <div className="bg-[#F8FAFC] p-4 rounded-lg border border-[#E2E8F0] text-xs space-y-2">
                  <div>
                    <span className="font-semibold text-[#334155] uppercase tracking-wider block mb-1">
                      Proof of Ownership
                    </span>
                    <p className="text-[#0F172A] leading-relaxed whitespace-pre-line">
                      {claim.proofDescription}
                    </p>
                  </div>

                  {claim.secretIdentifiers && (
                    <div className="pt-2 border-t border-[#E2E8F0] flex items-start gap-1.5 text-[#334155]">
                      <Lock className="w-3.5 h-3.5 text-[#3B82F6] mt-0.5 flex-shrink-0" />
                      <div>
                        <strong>Secret Identifier:</strong> {claim.secretIdentifiers}
                      </div>
                    </div>
                  )}

                  {claim.contactPhone && (
                    <div className="pt-1 flex items-center gap-1 text-[#64748B]">
                      <Phone className="w-3.5 h-3.5" />
                      <span>Contact phone: {claim.contactPhone}</span>
                    </div>
                  )}
                </div>

                {claim.status !== 'PENDING' && (
                  <div className="text-xs text-[#64748B] pt-1 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      Resolved by <strong className="text-[#0F172A]">{claim.reviewerName || 'Owner'}</strong> on{' '}
                      {claim.resolvedAt ? new Date(claim.resolvedAt).toLocaleDateString() : 'N/A'}
                    </div>
                    {claim.reviewerNotes && (
                      <span className="italic">Notes: &ldquo;{claim.reviewerNotes}&rdquo;</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : (
        submittedClaims.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="No submitted claims"
            description="When you find an item that belongs to you, submit a claim from its detail page."
          />
        ) : (
          <div className="space-y-4">
            {submittedClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white rounded-lg border border-[#E2E8F0] shadow-subtle p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge type={claim.itemType} size="sm" />
                      <Badge status={claim.status} size="sm" />
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A]">{claim.itemTitle}</h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Submitted on {new Date(claim.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {claim.status === 'PENDING' && (
                    <button
                      onClick={() => handleWithdrawClaim(claim.id)}
                      className="px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors self-start sm:self-auto flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Withdraw Claim</span>
                    </button>
                  )}
                </div>

                <div className="bg-[#F8FAFC] p-4 rounded-lg text-xs space-y-2 border border-[#E2E8F0]">
                  <span className="font-semibold text-[#334155] block">Your Proof Description:</span>
                  <p className="text-[#64748B]">{claim.proofDescription}</p>

                  {claim.reviewerNotes && (
                    <div className="pt-2 border-t border-[#E2E8F0] text-[#0F172A]">
                      <strong>Reviewer Feedback:</strong> &ldquo;{claim.reviewerNotes}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Review Modal */}
      {selectedClaim && (
        <Modal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          title={`Review Claim on "${selectedClaim.itemTitle}"`}
        >
          <div className="space-y-4 text-[#0F172A]">
            {reviewError && (
              <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium">
                {reviewError}
              </div>
            )}

            <div className="p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-xs space-y-2">
              <div>
                <span className="font-semibold text-[#334155]">Claimant:</span> {selectedClaim.claimantName}
              </div>
              <div>
                <span className="font-semibold text-[#334155]">Proof Provided:</span>
                <p className="mt-1 text-[#0F172A] whitespace-pre-line">{selectedClaim.proofDescription}</p>
              </div>
              {selectedClaim.secretIdentifiers && (
                <div className="pt-2 border-t border-[#E2E8F0] text-[#172554] font-medium">
                  Secret Identifier: {selectedClaim.secretIdentifiers}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Review Notes (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Provide notes or pickup instructions..."
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                className="saas-input"
              />
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                Approving this claim marks the item as <strong>RESOLVED</strong> and closes other pending claims.
              </span>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={processingReview}
                onClick={() => handleReviewDecision(false)}
                className="py-2 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject Claim</span>
              </button>

              <button
                type="button"
                disabled={processingReview}
                onClick={() => handleReviewDecision(true)}
                className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Approve Claim</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
