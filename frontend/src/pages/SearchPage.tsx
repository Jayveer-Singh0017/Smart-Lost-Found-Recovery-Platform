import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { itemService } from '../services/itemService';
import { categoryService } from '../services/categoryService';
import { ItemSummaryResponse, CategoryDto } from '../types';
import { ItemCard } from '../components/ItemCard';
import { EmptyState } from '../components/EmptyState';
import { Search, MapPin, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [type, setType] = useState<string>(searchParams.get('type') || '');
  const [categoryId, setCategoryId] = useState<string>(searchParams.get('categoryId') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<ItemSummaryResponse[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  const hasActiveSearch = Boolean(
    keyword.trim() || type || categoryId || city.trim() || startDate || endDate || searchParams.toString()
  );

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(() => {});
  }, []);

  const fetchResults = async () => {
    if (!hasActiveSearch) {
      setItems([]);
      setTotalPages(0);
      setTotalElements(0);
      return;
    }

    try {
      setLoading(true);
      const params: any = {
        page,
        size: 12,
        sortBy: 'createdAt',
        direction: 'desc',
      };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (type) params.type = type;
      if (categoryId) params.categoryId = categoryId;
      if (city.trim()) params.city = city.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const paged = await itemService.searchReports(params);
      setItems(paged.content);
      setTotalPages(paged.totalPages);
      setTotalElements(paged.totalElements);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [page, type, categoryId, searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    const newParams = new URLSearchParams();
    if (keyword.trim()) newParams.set('keyword', keyword.trim());
    if (type) newParams.set('type', type);
    if (categoryId) newParams.set('categoryId', categoryId);
    if (city.trim()) newParams.set('city', city.trim());
    if (startDate) newParams.set('startDate', startDate);
    if (endDate) newParams.set('endDate', endDate);
    setSearchParams(newParams);
    if (newParams.toString()) {
      fetchResults();
    }
  };

  const handleClearFilters = () => {
    setKeyword('');
    setType('');
    setCategoryId('');
    setCity('');
    setStartDate('');
    setEndDate('');
    setPage(0);
    setItems([]);
    setTotalPages(0);
    setTotalElements(0);
    setSearchParams(new URLSearchParams());
  };

  const activeFiltersCount = [keyword, type, categoryId, city, startDate, endDate].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-[#0F172A]">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Search Lost &amp; Found Items</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Search reported belongings by keyword, city, category, or date range.
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-4">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative flex items-center">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search keywords (e.g. iPhone, wallet, keys)..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 focus:border-[#3B82F6]"
              />
            </div>

            <div className="md:col-span-3 relative flex items-center">
              <MapPin className="w-4 h-4 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter by city..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 focus:border-[#3B82F6]"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(0);
                }}
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 focus:border-[#3B82F6]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 h-10 px-4 bg-[#172554] hover:bg-[#1E3A8A] text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                Search
              </button>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="h-10 px-3 text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] rounded-lg bg-white hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  title="Clear all filters"
                  aria-label="Clear all filters"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Type Toggle & Date Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0] text-xs">
            <div className="flex items-center gap-1 bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => {
                  setType('');
                  setPage(0);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  type === '' ? 'bg-[#172554] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                All Reports
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('LOST');
                  setPage(0);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  type === 'LOST' ? 'bg-rose-600 text-white' : 'text-[#64748B] hover:text-rose-600'
                }`}
              >
                Lost Only
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('FOUND');
                  setPage(0);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  type === 'FOUND' ? 'bg-emerald-600 text-white' : 'text-[#64748B] hover:text-emerald-600'
                }`}
              >
                Found Only
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[#64748B]">
              <span>Incident date:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-md text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 focus:border-[#3B82F6]"
              />
              <span>to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-md text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/25 focus:border-[#3B82F6]"
              />
            </div>
          </div>
        </form>
      </div>

      {/* Results Area */}
      {!hasActiveSearch ? (
        <EmptyState
          icon={Search}
          title="Start a search to view items"
          description="Enter a keyword, city, category, or select Lost / Found above to search matching reports."
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-[#64748B] px-1">
            <span>
              Showing <strong className="text-[#0F172A]">{totalElements}</strong> matching report{totalElements === 1 ? '' : 's'}
            </span>
            {activeFiltersCount > 0 && (
              <span className="text-xs text-[#3B82F6] font-medium">
                {activeFiltersCount} active filter{activeFiltersCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white rounded-lg p-4 border border-[#E2E8F0] animate-pulse space-y-3">
                  <div className="aspect-[16/10] bg-[#F1F5F9] rounded-md" />
                  <div className="h-4 bg-[#F1F5F9] rounded w-3/4" />
                  <div className="h-3 bg-[#F1F5F9] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching reports found"
              description="Try broadening your keywords or clearing some filters."
              actionText="Clear All Filters"
              onAction={handleClearFilters}
            />
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-sm text-[#64748B] px-2">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
