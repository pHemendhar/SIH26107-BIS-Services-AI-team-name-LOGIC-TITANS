import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Layers,
  Calendar,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
  AlertCircle,
  SlidersHorizontal,
  BookmarkCheck,
} from 'lucide-react';
import {
  getStandards,
  getCategories,
} from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import StandardsSearchInput from '../components/standards/StandardsSearchInput.jsx';
import StandardsFilterSidebar from '../components/standards/StandardsFilterSidebar.jsx';
import StandardCard from '../components/standards/StandardCard.jsx';
import StandardDetailModal from '../components/standards/StandardDetailModal.jsx';
import StandardsCompareModal, {
  StandardsCompareDock,
} from '../components/standards/StandardsCompareModal.jsx';
import { StandardCardSkeleton } from '../components/ui/Skeleton.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';

export default function StandardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL state parameters
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || 'All';
  const currentYear = searchParams.get('year') || 'All';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const currentSort = searchParams.get('sort') || 'is_number';
  const currentStandardId = searchParams.get('std') || null;

  // Local component states
  const [standards, setStandards] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);

  // Search input local state
  const [searchValue, setSearchValue] = useState(currentSearch);

  // Selection & modal states
  const [selectedStandard, setSelectedStandard] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [comparedStandards, setComparedStandards] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const { bookmarkedIds: bookmarks, toggleBookmark: toggleAuthBookmark } = useAuth();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Fetch Categories once on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        setLoadingCategories(true);
        const res = await getCategories();
        if (res.data) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      } finally {
        setLoadingCategories(false);
      }
    }
    loadCategories();
  }, []);

  // Synchronize search input if URL search changes from external link
  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  // Fetch standards whenever URL params change
  useEffect(() => {
    let isCancelled = false;

    async function loadStandards() {
      try {
        setLoading(true);
        setError(null);
        const res = await getStandards({
          search: currentSearch,
          category: currentCategory,
          year: currentYear,
          page: currentPage,
          limit: 9,
          sort: currentSort,
        });

        if (!isCancelled && res.data) {
          setStandards(res.data.standards || []);
          setPagination(
            res.data.pagination || {
              total: 0,
              page: 1,
              limit: 9,
              totalPages: 1,
              hasPrev: false,
              hasNext: false,
            }
          );
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('Error fetching standards:', err);
          setError(
            err.message || 'Failed to connect to Indian Standards database.'
          );
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadStandards();

    return () => {
      isCancelled = true;
    };
  }, [currentSearch, currentCategory, currentYear, currentPage, currentSort]);

  // If a standard ID is specified in URL query, open its detail modal
  useEffect(() => {
    if (currentStandardId) {
      setSelectedStandard({ id: parseInt(currentStandardId, 10) });
      setIsDetailModalOpen(true);
    }
  }, [currentStandardId]);

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper to update URL params
  const updateParams = useCallback(
    (newParams) => {
      const updated = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([key, val]) => {
        if (val === null || val === undefined || val === '' || val === 'All') {
          updated.delete(key);
        } else {
          updated.set(key, val);
        }
      });
      setSearchParams(updated);
    },
    [searchParams, setSearchParams]
  );

  // Search input handlers
  const handleSearchChange = (val) => {
    setSearchValue(val);
    updateParams({ search: val, page: 1 });
  };

  const handleClearSearch = () => {
    setSearchValue('');
    updateParams({ search: '', page: 1 });
  };

  const handleTagClick = (tag) => {
    setSearchValue(tag);
    updateParams({ search: tag, page: 1 });
  };

  // Filter handlers
  const handleCategoryChange = (category) => {
    updateParams({ category, page: 1 });
    setMobileFilterOpen(false);
  };

  const handleYearChange = (year) => {
    updateParams({ year, page: 1 });
  };

  const handleSortChange = (sort) => {
    updateParams({ sort, page: 1 });
  };

  const handleResetFilters = () => {
    setSearchValue('');
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      updateParams({ page: newPage });
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  // Standard Card Actions
  const handleSelectStandard = (standard) => {
    setSelectedStandard(standard);
    setIsDetailModalOpen(true);
    updateParams({ std: standard.id });
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedStandard(null);
    updateParams({ std: null });
  };

  const handleToggleBookmark = async (id) => {
    const isNowBookmarked = await toggleAuthBookmark(id);
    showToast(
      isNowBookmarked
        ? 'Standard saved to your bookmarks.'
        : 'Standard removed from bookmarks.'
    );
  };

  const handleToggleCompare = (standard) => {
    const exists = comparedStandards.some((s) => s.id === standard.id);
    if (exists) {
      setComparedStandards((prev) => prev.filter((s) => s.id !== standard.id));
    } else {
      if (comparedStandards.length >= 3) {
        showToast('You can compare a maximum of 3 standards at a time.');
        return;
      }
      setComparedStandards((prev) => [...prev, standard]);
    }
  };

  const handleRemoveCompare = (id) => {
    setComparedStandards((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearCompare = () => {
    setComparedStandards([]);
  };

  const hasActiveFilters =
    Boolean(currentSearch.trim()) ||
    currentCategory !== 'All' ||
    currentYear !== 'All';

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-5 z-50 bg-navy-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-navy-700 flex items-center gap-2 animate-fadeIn">
          <BookmarkCheck className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Header Strip */}
      <section className="gov-gradient-navy text-white py-10 px-4 border-b border-navy-700/50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-800/80 border border-navy-700 text-xs font-semibold text-saffron-400">
            <BookOpen className="w-3.5 h-3.5" />
            National Standards Repository
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
            Indian Standards (IS Codes) Catalog
          </h1>
          <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
            Search, explore technical specifications, testing parameters, and Quality Control Order (QCO) requirements across 30+ officially indexed Indian Standards.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar (Desktop Filters) */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24">
              <StandardsFilterSidebar
                categories={categories}
                loadingCategories={loadingCategories}
                selectedCategory={currentCategory}
                onCategoryChange={handleCategoryChange}
                selectedYear={currentYear}
                onYearChange={handleYearChange}
                selectedSort={currentSort}
                onSortChange={handleSortChange}
                onResetFilters={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
                totalResults={pagination.total}
              />
            </div>
          </div>

          {/* Right Main Column (Search, Active Chips, Grid, Pagination) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search Bar */}
            <StandardsSearchInput
              value={searchValue}
              onChange={handleSearchChange}
              onClear={handleClearSearch}
              onTagClick={handleTagClick}
            />

            {/* Mobile Filter & Controls Bar */}
            <div className="flex items-center justify-between gap-3 lg:hidden pt-1">
              <Button
                variant="secondary"
                size="sm"
                icon={SlidersHorizontal}
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="w-full justify-between"
              >
                <span>Filters & Sorting</span>
                {hasActiveFilters && (
                  <span className="w-2 h-2 rounded-full bg-saffron-500" />
                )}
              </Button>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFilterOpen && (
              <div className="lg:hidden p-4 bg-white rounded-xl border border-slate-200 shadow-md animate-fadeIn">
                <StandardsFilterSidebar
                  categories={categories}
                  loadingCategories={loadingCategories}
                  selectedCategory={currentCategory}
                  onCategoryChange={handleCategoryChange}
                  selectedYear={currentYear}
                  onYearChange={handleYearChange}
                  selectedSort={currentSort}
                  onSortChange={handleSortChange}
                  onResetFilters={handleResetFilters}
                  hasActiveFilters={hasActiveFilters}
                  totalResults={pagination.total}
                />
              </div>
            )}

            {/* Active Filter Badges & Results Counter Bar */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  {loading ? (
                    'Searching standards...'
                  ) : (
                    <>
                      Showing{' '}
                      <strong className="text-navy-900">
                        {standards.length > 0
                          ? `${(pagination.page - 1) * pagination.limit + 1}–${Math.min(
                              pagination.page * pagination.limit,
                              pagination.total
                            )}`
                          : 0}
                      </strong>{' '}
                      of <strong className="text-navy-900">{pagination.total}</strong> Indian Standards
                    </>
                  )}
                </span>

                {/* Active Filter Chips */}
                {currentCategory !== 'All' && (
                  <span className="inline-flex items-center gap-1 bg-navy-50 text-navy-800 border border-navy-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                    <span>Category: {currentCategory}</span>
                    <button
                      type="button"
                      onClick={() => handleCategoryChange('All')}
                      className="hover:text-rose-600 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {currentYear !== 'All' && (
                  <span className="inline-flex items-center gap-1 bg-navy-50 text-navy-800 border border-navy-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                    <span>Year: {currentYear}</span>
                    <button
                      type="button"
                      onClick={() => handleYearChange('All')}
                      className="hover:text-rose-600 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {currentSearch.trim() && (
                  <span className="inline-flex items-center gap-1 bg-navy-50 text-navy-800 border border-navy-200 px-2 py-0.5 rounded-full text-xs font-semibold">
                    <span>Query: "{currentSearch}"</span>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="hover:text-rose-600 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-saffron-600 hover:text-saffron-700 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold">Error loading standards</h4>
                  <p className="text-xs mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Standards Card Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <StandardCardSkeleton key={i} />
                ))}
              </div>
            ) : standards.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {standards.map((std) => (
                  <StandardCard
                    key={std.id}
                    standard={std}
                    onSelect={handleSelectStandard}
                    isBookmarked={bookmarks.includes(std.id)}
                    onToggleBookmark={handleToggleBookmark}
                    isCompared={comparedStandards.some((s) => s.id === std.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            ) : (
              /* Empty Search State */
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-navy-900">
                    No matching standards found
                  </h3>
                  <p className="text-slate-500 text-xs md:text-sm max-w-md mx-auto">
                    We couldn't find any Indian Standards matching your current search query or active filter combination.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleResetFilters}
                    icon={RotateCcw}
                  >
                    Reset All Filters
                  </Button>
                </div>
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && pagination.totalPages > 1 && (
              <div className="pt-8 flex items-center justify-between border-t border-slate-200">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrev}
                  icon={ChevronLeft}
                >
                  Previous
                </Button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          pageNum === pagination.page
                            ? 'bg-navy-800 text-white shadow-xs'
                            : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNext}
                  icon={ChevronRight}
                  iconPosition="right"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Comparison Tray */}
      <StandardsCompareDock
        comparedStandards={comparedStandards}
        onRemove={handleRemoveCompare}
        onClearAll={handleClearCompare}
        onOpenModal={() => setIsCompareModalOpen(true)}
      />

      {/* Detail Modal */}
      {selectedStandard && (
        <StandardDetailModal
          standardId={selectedStandard.id}
          initialStandard={selectedStandard}
          isOpen={isDetailModalOpen}
          onClose={handleCloseDetailModal}
          isBookmarked={bookmarks.includes(selectedStandard.id)}
          onToggleBookmark={handleToggleBookmark}
        />
      )}

      {/* Compare Modal */}
      <StandardsCompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        standards={comparedStandards}
        onRemove={handleRemoveCompare}
      />
    </div>
  );
}
