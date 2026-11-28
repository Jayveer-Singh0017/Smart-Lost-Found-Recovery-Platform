import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { matchingService } from '../services/matchingService';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { useAuth } from '../context/AuthContext';
import { MatchResultDto, ItemReportResponse } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Calendar,
  FileCheck2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export const PotentialMatchesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [sourceItem, setSourceItem] = useState<ItemReportResponse | null>(null);
  const [matches, setMatches] = useState<MatchResultDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCandidate, setSelectedCandidate] = useState<MatchResultDto | null>(null);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [proofDescription, setProofDescription] = useState('');
  const [secretIdentifiers, setSecretIdentifiers] = useState('');
  const [claimPhone, setClaimPhone] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  useEffect(() => {
    const loadMatches = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [itemData, matchData] = await Promise.all([
          itemService.getReportById(Number(id)),
          matchingService.getMatchesForItem(Number(id)),
        ]);
        setSourceItem(itemData);
        setMatches(matchData);
      } catch {
        // error
      } finally {
        setLoading(false);
      }
    };
    loadMatches();
  }, [id]);

  const handleOpenClaimModal = (candidate: MatchResultDto) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedCandidate(candidate);
    setProofDescription('');
    setSecretIdentifiers('');
    setClaimPhone('');
    setClaimSuccess(false);
    setClaimError(null);
    setClaimModalOpen(true);
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate) return;
    try {
      setSubmittingClaim(true);
      setClaimError(null);
      await claimService.submitClaim({
        itemReportId: selectedCandidate.matchedItem.id,
        proofDescription,
        secretIdentifiers: secretIdentifiers.trim() || undefined,
        contactPhone: claimPhone.trim() || undefined,
      });
      setClaimSuccess(true);
      setTimeout(() => {
        setClaimModalOpen(false);
        setClaimSuccess(false);
      }, 2000);
    } catch (err: any) {
      setClaimError(err.response?.data?.message || 'Failed to submit claim on this candidate.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-blue-700 bg-blue-50 border-blue-200';
    return 'text-amber-700 bg-amber-50 border-amber-200';
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-[#0F172A]">
        <div className="w-10 h-10 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        <h3 className="text-base font-semibold mt-4">Finding potential matches...</h3>
        <p className="text-xs text-[#64748B] mt-1">Comparing categories, descriptions, locations, and dates.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <Link
        to={sourceItem ? `/items/${sourceItem.id}` : '/search'}
        className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to item details
      </Link>

      {/* Source Item Context Banner */}
      {sourceItem && (
        <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge type={sourceItem.type} size="sm" />
              <span className="text-xs font-semibold text-[#3B82F6] uppercase tracking-wider">
                {sourceItem.categoryName}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">{sourceItem.title}</h2>
            <div className="flex items-center gap-3 text-xs text-[#64748B]">
              <span>{sourceItem.city} • {sourceItem.locationAddress}</span>
              <span>•</span>
              <span>Incident: {sourceItem.incidentDate}</span>
            </div>
          </div>

          <span className="text-xs font-medium px-3 py-1.5 rounded-md bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]">
            Comparing against {sourceItem.type === 'LOST' ? 'FOUND' : 'LOST'} reports
          </span>
        </div>
      )}

      {/* Results Header */}
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#3B82F6]" />
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Potential Matches ({matches.length})
          </h1>
        </div>
        <p className="text-xs text-[#64748B] mt-1">
          Ranked by multi-factor similarity score (0 – 100)
        </p>
      </div>

      {/* Verification Notice */}
      <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200 text-[#334155] text-xs flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#3B82F6] mt-0.5 flex-shrink-0" />
        <div>
          <strong className="text-[#0F172A]">Verification Notice:</strong> Match scores indicate similarity across category, keywords, location, and date. Formal claim submission and verification are required before recovery.
        </div>
      </div>

      {/* Candidate Matches List */}
      {matches.length === 0 ? (
        <div className="bg-white p-10 rounded-lg border border-[#E2E8F0] text-center space-y-3">
          <Sparkles className="w-9 h-9 text-[#64748B] mx-auto opacity-50" />
          <h3 className="text-base font-semibold text-[#0F172A]">No Matches Found Yet</h3>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            You will receive an in-app notification when a compatible item is reported.
          </p>
          <div className="pt-2">
            <Link
              to="/search"
              className="inline-flex px-4 py-2 text-xs font-medium text-[#172554] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
            >
              Search items manually
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {matches.map((match, idx) => (
            <div
              key={match.matchedItem.id}
              className="bg-white rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg bg-[#F8FAFC] overflow-hidden flex-shrink-0 border border-[#E2E8F0]">
                    {match.matchedItem.primaryImageUrl ? (
                      <img
                        src={match.matchedItem.primaryImageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                        <FileCheck2 className="w-5 h-5 stroke-[1.5]" />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#64748B]">Rank #{idx + 1}</span>
                      <Badge type={match.matchedItem.type} size="sm" />
                      <span className="text-xs font-semibold text-[#3B82F6] uppercase tracking-wider">
                        {match.matchedItem.categoryName}
                      </span>
                    </div>
                    <Link
                      to={`/items/${match.matchedItem.id}`}
                      className="text-base font-semibold text-[#0F172A] hover:text-[#3B82F6] transition-colors"
                    >
                      {match.matchedItem.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{match.matchedItem.city} • {match.matchedItem.locationAddress}</span>
                      <span>•</span>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Incident: {match.matchedItem.incidentDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 flex-shrink-0">
                  <div className={`px-3 py-1.5 rounded-lg border font-bold text-sm flex items-center gap-1.5 ${getScoreColor(match.score)}`}>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{match.score}% Match</span>
                  </div>
                  <span className="text-[11px] text-[#64748B]">Similarity Score</span>
                </div>
              </div>

              {/* Score Factor Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] text-xs">
                <div>
                  <div className="flex justify-between text-[#64748B] font-medium mb-1">
                    <span>Category</span>
                    <span className="text-[#0F172A]">{match.explanation.categoryScore}/35</span>
                  </div>
                  <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#172554]"
                      style={{ width: `${(match.explanation.categoryScore / 35) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[#64748B] font-medium mb-1">
                    <span>Keywords</span>
                    <span className="text-[#0F172A]">{match.explanation.textScore}/30</span>
                  </div>
                  <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#3B82F6]"
                      style={{ width: `${(match.explanation.textScore / 30) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[#64748B] font-medium mb-1">
                    <span>Location</span>
                    <span className="text-[#0F172A]">{match.explanation.locationScore}/20</span>
                  </div>
                  <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600"
                      style={{ width: `${(match.explanation.locationScore / 20) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[#64748B] font-medium mb-1">
                    <span>Date</span>
                    <span className="text-[#0F172A]">{match.explanation.dateProximityScore}/15</span>
                  </div>
                  <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${(match.explanation.dateProximityScore / 15) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Reasons */}
              <div>
                <span className="text-xs font-semibold text-[#334155] uppercase tracking-wider block mb-2">
                  Match Reasons
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {match.explanation.matchReasons.map((reason, i) => (
                    <div key={i} className="flex items-center text-xs text-[#334155] gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                <Link
                  to={`/items/${match.matchedItem.id}`}
                  className="text-xs font-medium text-[#3B82F6] hover:text-[#2563EB] transition-colors flex items-center gap-1"
                >
                  View Item Details <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                {match.matchedItem.type === 'FOUND' && (
                  <button
                    onClick={() => handleOpenClaimModal(match)}
                    className="px-3.5 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Claim This Found Item</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Claim Modal */}
      {selectedCandidate && (
        <Modal
          isOpen={claimModalOpen}
          onClose={() => setClaimModalOpen(false)}
          title={`Submit Claim on "${selectedCandidate.matchedItem.title}"`}
        >
          {claimSuccess ? (
            <div className="py-6 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="text-base font-semibold text-[#0F172A]">Claim Submitted</h4>
              <p className="text-xs text-[#64748B]">
                The finder has been notified and will review your ownership details.
              </p>
            </div>
          ) : (
            <form onSubmit={handleClaimSubmit} className="space-y-4 text-[#0F172A]">
              {claimError && (
                <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium">
                  {claimError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Proof of Ownership *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail purchase history, unique markings, or loss context..."
                  value={proofDescription}
                  onChange={(e) => setProofDescription(e.target.value)}
                  className="saas-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Secret Identifier (Confidential)
                </label>
                <input
                  type="text"
                  placeholder="Lockscreen pattern, serial number, engraved initials..."
                  value={secretIdentifiers}
                  onChange={(e) => setSecretIdentifiers(e.target.value)}
                  className="saas-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={claimPhone}
                  onChange={(e) => setClaimPhone(e.target.value)}
                  className="saas-input"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="flex-1 py-2 bg-white text-[#334155] hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClaim || proofDescription.length < 10}
                  className="flex-1 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submittingClaim ? 'Submitting...' : 'Confirm Claim'}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
};
