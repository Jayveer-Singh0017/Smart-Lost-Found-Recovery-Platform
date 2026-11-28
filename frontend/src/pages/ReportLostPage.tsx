import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { itemService } from '../services/itemService';
import { categoryService } from '../services/categoryService';
import { CategoryDto } from '../types';
import { AlertCircle, Upload, ArrowLeft, ArrowRight } from 'lucide-react';

const lostSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(150),
  categoryId: z.coerce.number().min(1, 'Please select a category'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  distinguishingCharacteristics: z.string().optional(),
  city: z.string().min(2, 'City is required').max(100),
  locationAddress: z.string().min(3, 'Location address is required').max(255),
  incidentDate: z.string().min(1, 'Incident date is required'),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
});

type LostFormData = z.infer<typeof lostSchema>;

export const ReportLostPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(() => {});
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LostFormData>({
    resolver: zodResolver(lostSchema),
    defaultValues: {
      incidentDate: new Date().toISOString().split('T')[0],
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: LostFormData) => {
    try {
      setSubmitting(true);
      setErrorMessage(null);

      const payload = {
        ...data,
        type: 'LOST',
      };

      const createdItem = await itemService.createReport(payload);

      if (selectedFile) {
        try {
          await itemService.uploadImage(createdItem.id, selectedFile);
        } catch {
          // non-blocking
        }
      }

      navigate(`/items/${createdItem.id}/matches`);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to submit report. Please review your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5 text-[#0F172A]">
      <Link
        to="/dashboard"
        className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E2E8F0] shadow-subtle">
        <div className="mb-6 pb-5 border-b border-[#E2E8F0]">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold mb-2">
            Lost Item Report
          </span>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Report a Lost Item</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Provide clear details so SmartRecovery can match your report with found items.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Item Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Midnight Black iPhone 15 Pro in Dark Green Case"
              {...register('title')}
              className="saas-input"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Category *
              </label>
              <select {...register('categoryId')} className="saas-input">
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="mt-1 text-xs text-rose-600">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Incident Date *
              </label>
              <input
                type="date"
                max={new Date().toISOString().split('T')[0]}
                {...register('incidentDate')}
                className="saas-input"
              />
              {errors.incidentDate && <p className="mt-1 text-xs text-rose-600">{errors.incidentDate.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                City *
              </label>
              <input
                type="text"
                placeholder="e.g. Seattle"
                {...register('city')}
                className="saas-input"
              />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Approximate Location *
              </label>
              <input
                type="text"
                placeholder="e.g. Westlake Station, near platform 2"
                {...register('locationAddress')}
                className="saas-input"
              />
              {errors.locationAddress && <p className="mt-1 text-xs text-rose-600">{errors.locationAddress.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Description *
            </label>
            <textarea
              rows={4}
              placeholder="Provide color, brand, model, contents, or circumstances of losing it..."
              {...register('description')}
              className="saas-input"
            />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Distinguishing Characteristics <span className="text-[#64748B] font-normal">(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="Specific scratches, stickers, engravings, or markings..."
              {...register('distinguishingCharacteristics')}
              className="saas-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
              Item Photo <span className="text-[#64748B] font-normal">(optional)</span>
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] hover:border-[#3B82F6] rounded-lg cursor-pointer text-xs font-medium text-[#334155] transition-colors">
                <Upload className="w-4 h-4 text-[#3B82F6]" />
                <span>{selectedFile ? selectedFile.name : 'Choose image (JPG, PNG, WebP)'}</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {filePreview && (
                <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#E2E8F0]">
                  <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-[#172554] hover:bg-[#1E3A8A] text-white font-medium rounded-lg text-sm transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Submit Report &amp; Find Matches</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
