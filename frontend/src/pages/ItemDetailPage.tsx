import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { categoryService } from '../services/categoryService';
import { useAuth } from '../context/AuthContext';
import { ItemReportResponse, CategoryDto } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import {
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Upload,
  User,
  ArrowLeft,
  Mail,
  Phone,
  FileCheck2,
  Trash2,
  CheckCircle,
  Edit3,
  X,
} from 'lucide-react';

export const ItemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [item, setItem] = useState<ItemReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [proofDescription, setProofDescription] = useState('');
  const [secretIdentifiers, setSecretIdentifiers] = useState('');
  const [claimPhone, setClaimPhone] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('Suspicious listing');
  const [flagDetails, setFlagDetails] = useState('');
  const [flagSubmitted, setFlagSubmitted] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [editTitle, setEditTitle] = useState('');
  const [editCategoryId, setEditCategoryId] = useState<number>(0);
  const [editDescription, setEditDescription] = useState('');
  const [editDistinguishingCharacteristics, setEditDistinguishingCharacteristics] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editLocationAddress, setEditLocationAddress] = useState('');
  const [editIncidentDate, setEditIncidentDate] = useState('');
  const [editContactEmail, setEditContactEmail] = useState('');
  const [editContactPhone, setEditContactPhone] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState(false);

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(() => {});
  }, []);

  const openEditModal = () => {
    if (!item) return;
    setEditTitle(item.title);
    setEditCategoryId(item.categoryId);
    setEditDescription(item.description);
    setEditDistinguishingCharacteristics(item.distinguishingCharacteristics || '');
    setEditCity(item.city);
    setEditLocationAddress(item.locationAddress);
    setEditIncidentDate(item.incidentDate);
    setEditContactEmail(item.contactEmail || '');
    setEditContactPhone(item.contactPhone || '');
    setEditError(null);
    setEditSuccess(false);
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    try {
      setEditSubmitting(true);
      setEditError(null);
      await itemService.updateReport(item.id, {
        title: editTitle.trim(),
        categoryId: editCategoryId,
        description: editDescription.trim(),
        distinguishingCharacteristics: editDistinguishingCharacteristics.trim() || undefined,
        city: editCity.trim(),
        locationAddress: editLocationAddress.trim(),
        incidentDate: editIncidentDate,
        contactEmail: editContactEmail.trim() || undefined,
        contactPhone: editContactPhone.trim() || undefined,
      });
      setEditSuccess(true);
      await fetchItem();
      setTimeout(() => {
        setEditModalOpen(false);
        setEditSuccess(false);
      }, 1500);
    } catch (err: any) {
      setEditError(err.response?.data?.message || 'Failed to update report. Please verify all inputs.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const fetchItem = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await itemService.getReportById(Number(id));
      setItem(data);
      if (data.images && data.images.length > 0) {
        setSelectedImage(data.images[0].imageUrl);
      } else {
        setSelectedImage(null);
      }
    } catch {
      setItem(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    try {
      setClaimSubmitting(true);
      setClaimError(null);
      await claimService.submitClaim({
        itemReportId: item.id,
        proofDescription: proofDescription.trim(),
        secretIdentifiers: secretIdentifiers.trim() || undefined,
        contactPhone: claimPhone.trim() || undefined,
      });
      setClaimSuccess(true);
      fetchItem();
    } catch (err: any) {
      setClaimError(err.response?.data?.message || 'Failed to submit claim. Ensure all details are valid.');
    } finally {
      setClaimSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!item || !window.confirm('Are you sure you want to withdraw this listing? This action cannot be undone.')) {
      return;
    }
    try {
      await itemService.withdrawReport(item.id);
      fetchItem();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to withdraw report');
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!item || !window.confirm('Delete this photo?')) return;
    try {
      setDeletingImageId(imageId);
      await itemService.deleteImage(item.id, imageId);
      await fetchItem();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete photo');
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    try {
      await itemService.flagReport(item.id, flagReason, flagDetails);
      setFlagSubmitted(true);
      setTimeout(() => {
        setFlagModalOpen(false);
        setFlagSubmitted(false);
      }, 2000);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to flag report');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!item || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    try {
      setUploadingImage(true);
      await itemService.uploadImage(item.id, file);
      await fetchItem();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="w-9 h-9 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        <p className="text-[#64748B] text-sm mt-4">Loading item details...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-[#0F172A]">
        <h2 className="text-xl font-bold mb-2">Item Not Found</h2>
        <p className="text-[#64748B] text-sm mb-6">The requested item report does not exist or has been removed.</p>
        <Link to="/search" className="px-4 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-sm font-medium transition-colors">
          Return to Search
        </Link>
      </div>
    );
  }

  const isOwner = item.owner;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Showcase */}
        <div className="md:col-span-6 space-y-3">
          <div className="relative aspect-[4/3] bg-white rounded-lg overflow-hidden border border-[#E2E8F0] shadow-subtle flex items-center justify-center">
            {selectedImage ? (
              <img src={selectedImage} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-[#64748B] p-6">
                <FileCheck2 className="w-10 h-10 stroke-[1.5] mx-auto mb-2 opacity-40" />
                <span className="text-xs font-medium">No photos uploaded for this report</span>
              </div>
            )}
            <div className="absolute top-3 left-3 flex gap-1.5">
              <Badge type={item.type} />
              <Badge status={item.status} />
            </div>
          </div>

          {item.images && item.images.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {item.images.map((img) => (
                <div key={img.id} className="relative group flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition block cursor-pointer ${
                      selectedImage === img.imageUrl ? 'border-[#3B82F6]' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                  {isOwner && item.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteImage(img.id);
                      }}
                      disabled={deletingImageId === img.id}
                      title="Delete photo"
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center hover:bg-rose-700 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {isOwner && item.status !== 'RESOLVED' && (
            <div className="pt-1">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-[#334155] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>{uploadingImage ? 'Uploading...' : 'Attach Photo'}</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Right Column: Details & Actions */}
        <div className="md:col-span-6 space-y-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
              {item.categoryName}
            </span>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mt-1">{item.title}</h1>
          </div>

          <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-3">
            <div className="flex items-center text-sm text-[#334155]">
              <MapPin className="w-4 h-4 text-[#64748B] mr-2 flex-shrink-0" />
              <span>
                <strong className="text-[#0F172A]">{item.city}</strong> • {item.locationAddress}
              </span>
            </div>

            <div className="flex items-center text-sm text-[#334155]">
              <Calendar className="w-4 h-4 text-[#64748B] mr-2 flex-shrink-0" />
              <span>
                Incident Date: <strong className="text-[#0F172A]">{item.incidentDate}</strong>
              </span>
            </div>

            <div className="flex items-center text-sm text-[#334155]">
              <User className="w-4 h-4 text-[#64748B] mr-2 flex-shrink-0" />
              <span>
                Reported by: <strong className="text-[#0F172A]">{item.reporterName}</strong>
              </span>
            </div>

            {isOwner && (
              <div className="pt-3 border-t border-[#E2E8F0] text-xs space-y-1 text-[#64748B]">
                <div className="font-semibold text-[#0F172A] mb-1">Your Contact Details (Private):</div>
                {item.contactEmail && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {item.contactEmail}
                  </div>
                )}
                {item.contactPhone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> {item.contactPhone}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions Bar */}
          <div className="flex flex-wrap gap-2.5">
            <Link
              to={`/items/${item.id}/matches`}
              className="flex-1 min-w-[170px] py-2.5 px-4 bg-[#172554] hover:bg-[#1E3A8A] text-white font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Find Matches</span>
            </Link>

            {!isOwner && item.status !== 'RESOLVED' && item.status !== 'WITHDRAWN' && (
              <button
                onClick={() => {
                  if (!isAuthenticated) navigate('/login');
                  else setClaimModalOpen(true);
                }}
                className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Claim Item</span>
              </button>
            )}

            {isOwner && item.status !== 'RESOLVED' && item.status !== 'WITHDRAWN' && (
              <>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="py-2.5 px-3.5 text-[#334155] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleWithdraw}
                  className="py-2.5 px-3.5 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Withdraw</span>
                </button>
              </>
            )}

            {isOwner && (
              <Link
                to="/claims"
                className="py-2.5 px-3.5 text-[#334155] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
                <span>Claims</span>
              </Link>
            )}

            {!isOwner && (
              <button
                onClick={() => {
                  if (!isAuthenticated) navigate('/login');
                  else setFlagModalOpen(true);
                }}
                className="p-2.5 text-[#64748B] hover:text-[#0F172A] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                title="Flag listing as suspicious"
                aria-label="Flag listing"
              >
                <AlertTriangle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white p-6 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-5">
        <div>
          <h3 className="text-base font-semibold text-[#0F172A] mb-2">Description</h3>
          <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">{item.description}</p>
        </div>

        {item.distinguishingCharacteristics && (
          <div className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-[#0F172A] mb-2">Distinguishing Characteristics</h3>
            <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
              {item.distinguishingCharacteristics}
            </p>
          </div>
        )}
      </div>

      {/* Claim Modal */}
      <Modal isOpen={claimModalOpen} onClose={() => setClaimModalOpen(false)} title="Submit Ownership Claim">
        {claimSuccess ? (
          <div className="py-6 text-center space-y-2">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-200">
              <CheckCircle className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="text-base font-semibold text-[#0F172A]">Claim Submitted</h4>
            <p className="text-xs text-[#64748B]">
              The reporter has been notified. You can track this under Claims.
            </p>
          </div>
        ) : (
          <form onSubmit={handleClaimSubmit} className="space-y-4">
            <p className="text-xs text-[#64748B]">
              Provide verifiable proof that you own this item. The reporter will review these details before approving recovery.
            </p>

            {claimError && (
              <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium">
                {claimError}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">Proof Description *</label>
              <textarea
                rows={3}
                required
                placeholder="Explain where you purchased it, how you lost it, contents, or unique marks..."
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
                className="saas-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Secret Identifiers (Private to Owner &amp; Admin)
              </label>
              <input
                type="text"
                placeholder="Serial number fragment, lockscreen description, engravings..."
                value={secretIdentifiers}
                onChange={(e) => setSecretIdentifiers(e.target.value)}
                className="saas-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Contact Phone (Optional)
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
                className="flex-1 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={claimSubmitting || proofDescription.length < 10}
                className="flex-1 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
              >
                {claimSubmitting ? 'Submitting...' : 'Submit Claim'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Flag Modal */}
      <Modal isOpen={flagModalOpen} onClose={() => setFlagModalOpen(false)} title="Report Listing">
        {flagSubmitted ? (
          <div className="py-6 text-center space-y-2">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="text-base font-semibold text-[#0F172A]">Report Received</h4>
            <p className="text-xs text-[#64748B]">Moderators will review this listing shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleFlagSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">Reason</label>
              <select
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                className="saas-input"
              >
                <option value="Suspicious listing">Suspicious listing or fraudulent claim</option>
                <option value="Inappropriate content">Inappropriate or prohibited content</option>
                <option value="Spam or duplicate">Spam or duplicate posting</option>
                <option value="Incorrect information">Misleading location or information</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">Details (Optional)</label>
              <textarea
                rows={3}
                placeholder="Describe why this listing should be reviewed..."
                value={flagDetails}
                onChange={(e) => setFlagDetails(e.target.value)}
                className="saas-input"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setFlagModalOpen(false)}
                className="flex-1 py-2 bg-white text-[#334155] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Item Report">
        {editSuccess ? (
          <div className="py-6 text-center space-y-2">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-200">
              <CheckCircle className="w-6 h-6 stroke-[2]" />
            </div>
            <h4 className="text-base font-semibold text-[#0F172A]">Listing Updated</h4>
            <p className="text-xs text-[#64748B]">Your changes have been saved.</p>
          </div>
        ) : (
          <form onSubmit={handleEditSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            {editError && (
              <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium">
                {editError}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">Item Title *</label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={150}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="saas-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">Category *</label>
                <select
                  required
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(Number(e.target.value))}
                  className="saas-input"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">Incident Date *</label>
                <input
                  type="date"
                  required
                  max={new Date().toISOString().split('T')[0]}
                  value={editIncidentDate}
                  onChange={(e) => setEditIncidentDate(e.target.value)}
                  className="saas-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="saas-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">Location Address *</label>
                <input
                  type="text"
                  required
                  value={editLocationAddress}
                  onChange={(e) => setEditLocationAddress(e.target.value)}
                  className="saas-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">Description *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="saas-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1">
                Distinguishing Characteristics (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Serial numbers, stickers, scratches..."
                value={editDistinguishingCharacteristics}
                onChange={(e) => setEditDistinguishingCharacteristics(e.target.value)}
                className="saas-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">Contact Phone</label>
                <input
                  type="tel"
                  value={editContactPhone}
                  onChange={(e) => setEditContactPhone(e.target.value)}
                  className="saas-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1">Contact Email</label>
                <input
                  type="email"
                  value={editContactEmail}
                  onChange={(e) => setEditContactEmail(e.target.value)}
                  className="saas-input"
                />
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="flex-1 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editSubmitting || editTitle.length < 3 || editDescription.length < 10}
                className="flex-1 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
              >
                {editSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
