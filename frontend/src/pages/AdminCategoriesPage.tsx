import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { categoryService } from '../services/categoryService';
import { CategoryDto } from '../types';
import { Modal } from '../components/Modal';
import { ArrowLeft, Plus } from 'lucide-react';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Package');
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAllCategoriesAdmin();
      setCategories(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await categoryService.createCategory({ name, description, icon });
      setModalOpen(false);
      setName('');
      setDescription('');
      setIcon('Package');
      await fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await categoryService.toggleCategory(id);
      await fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle category');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors gap-1.5 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Category Management</h1>
          <p className="text-sm text-[#64748B] mt-1">Configure item categories and active status.</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white font-medium text-sm rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((c) => (
            <div
              key={c.id}
              className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[#64748B]">ID #{c.id}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                      c.active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-[#64748B] border border-[#E2E8F0]'
                    }`}
                  >
                    {c.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#0F172A]">{c.name}</h3>
                <p className="text-xs text-[#64748B] mt-1">{c.description || 'No description provided'}</p>
                <div className="text-[11px] text-[#64748B] mt-2 font-mono">Icon: {c.icon || 'Package'}</div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end">
                <button
                  onClick={() => handleToggle(c.id)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    c.active
                      ? 'text-rose-700 hover:bg-rose-50'
                      : 'text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {c.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Category">
        <form onSubmit={handleCreate} className="space-y-4 text-[#0F172A]">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Sporting Goods"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="saas-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe types of items included in this category..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="saas-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">
              Lucide Icon Identifier
            </label>
            <input
              type="text"
              placeholder="e.g. Package, Smartphone, Watch, Key"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="saas-input"
            />
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] rounded-lg text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="flex-1 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Creating...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
