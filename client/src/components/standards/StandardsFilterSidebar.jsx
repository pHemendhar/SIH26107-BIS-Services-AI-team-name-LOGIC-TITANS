import React from 'react';
import { Filter, RotateCcw, Calendar, Layers, ArrowDownUp } from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import { CategoryFilterSkeleton } from '../ui/Skeleton.jsx';

const YEAR_OPTIONS = [
  { label: 'All Years', value: 'All' },
  { label: '2020 & Newer', value: '2020' },
  { label: '2015 – 2019', value: '2015' },
  { label: '2010 – 2014', value: '2010' },
  { label: '2000 – 2009', value: '2000' },
  { label: 'Pre-2000', value: '1990' },
];

const SORT_OPTIONS = [
  { label: 'Standard Code (A – Z)', value: 'is_number' },
  { label: 'Most Popular / Viewed', value: 'popular' },
  { label: 'Year: Newest First', value: 'year' },
];

/**
 * Filter and Sort Sidebar for Standards Exploration
 */
export default function StandardsFilterSidebar({
  categories = [],
  loadingCategories = false,
  selectedCategory = 'All',
  onCategoryChange,
  selectedYear = 'All',
  onYearChange,
  selectedSort = 'is_number',
  onSortChange,
  onResetFilters,
  hasActiveFilters = false,
  totalResults = 0,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-6">
      {/* Header & Reset */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-navy-800" />
          <h2 className="font-bold text-navy-900 text-sm tracking-wide uppercase">
            Filters & Sort
          </h2>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-saffron-600 hover:text-saffron-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset All
          </button>
        )}
      </div>

      {/* Sort By Dropdown */}
      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <ArrowDownUp className="w-3.5 h-3.5 text-slate-500" />
          Sort Results
        </label>
        <select
          value={selectedSort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-navy-800/30 focus:border-navy-800"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Category Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            Category
          </label>
        </div>

        {loadingCategories ? (
          <CategoryFilterSkeleton />
        ) : (
          <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
            {/* All Categories Option */}
            <button
              type="button"
              onClick={() => onCategoryChange('All')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-navy-800 text-white font-semibold shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>All Categories</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  selectedCategory === 'All'
                    ? 'bg-navy-700 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {totalResults}
              </span>
            </button>

            {/* Individual Categories */}
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => onCategoryChange(cat.category)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                    isSelected
                      ? 'bg-navy-800 text-white font-semibold shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate pr-2">{cat.category}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                      isSelected
                        ? 'bg-navy-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Year Filter */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          Publication Year
        </label>
        <select
          value={selectedYear}
          onChange={(e) => onYearChange(e.target.value)}
          className="w-full text-xs md:text-sm bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-navy-800/30 focus:border-navy-800"
        >
          {YEAR_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
