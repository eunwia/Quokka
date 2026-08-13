import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Plus, FileText, Download, CheckCircle2, 
  Sparkles, Tag, ShoppingBag, ArrowUpDown, User, RefreshCw, Eye
} from 'lucide-react';
import ListingDetailModal from './ListingDetailModal';
import CreateListingModal from './CreateListingModal';

const SUBJECT_OPTIONS = [
  'All', 'Biology', 'History', 'Computer Science', 'Mathematics', 
  'Business', 'Law', 'Engineering', 'Medicine', 'General'
];

export default function MarketplaceHome({ onNavigateAuth, onError }) {
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Modals
  const [selectedListingId, setSelectedListingId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (selectedSubject !== 'All') params.append('subject', selectedSubject);
      params.append('sortBy', sortBy);

      const res = await fetch(`/api/marketplace/listings?${params.toString()}`, {
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setListings(data.listings || []);
      } else {
        if (onError) onError(data.error || 'Failed to load marketplace listings');
      }
    } catch (err) {
      console.error(err);
      if (onError) onError('Failed to load marketplace listings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [selectedSubject, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Banner / Header */}
      <div className="bg-cardbg rounded-3xl p-6 sm:p-10 border border-quokka-200/80 shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-3xl">🛍️</span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-quokka-950 tracking-tight">
              Notes Marketplace
            </h1>
          </div>
          <p className="text-sm text-quokka-700 font-medium max-w-xl leading-relaxed">
            Buy and sell student-verified study reviewers, lecture notes, and practice exams.
            Set prices from ₱20 to ₱50!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="py-3.5 px-6 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer shrink-0 shadow-sm"
        >
          <Plus className="w-5 h-5 text-coral-600" />
          <span>Sell Your Notes</span>
        </button>
      </div>

      {/* Search & Filtering Controls */}
      <div className="space-y-4">
        {/* Search Bar & Sort */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-quokka-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes by topic, title, or keyword..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-cardbg border border-quokka-200 text-quokka-950 placeholder-quokka-400 text-sm focus:outline-none focus:border-quokka-500 focus:ring-2 focus:ring-quokka-200 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-quokka-200 hover:bg-quokka-300 text-quokka-950 font-semibold text-sm border border-quokka-300 transition-colors cursor-pointer"
          >
            Search
          </button>

          {/* Sort Selector */}
          <div className="relative w-full sm:w-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-3 pl-9 pr-8 rounded-2xl bg-cardbg border border-quokka-200 text-quokka-950 text-xs font-semibold appearance-none outline-none focus:border-quokka-500 cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="most-purchased">Most Purchased</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
            <ArrowUpDown className="w-4 h-4 text-quokka-500 absolute left-3 top-3.5 pointer-events-none" />
          </div>
        </form>

        {/* Subject Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-semibold text-quokka-600 uppercase tracking-wider shrink-0 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Subject:
          </span>
          {SUBJECT_OPTIONS.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className={`py-1.5 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedSubject === sub
                  ? 'bg-quokka-950 text-quokka-50 border border-quokka-950 shadow-sm'
                  : 'bg-cardbg text-quokka-800 hover:bg-quokka-100 border border-quokka-200'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Section */}
      {isLoading ? (
        <div className="bg-cardbg rounded-3xl p-12 text-center border border-quokka-200/80 shadow-soft space-y-3">
          <RefreshCw className="w-8 h-8 text-quokka-500 animate-spin mx-auto" />
          <p className="text-sm text-quokka-600 font-medium">Loading marketplace notes...</p>
        </div>
      ) : listings.length === 0 ? (
        /* Empty State */
        <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft max-w-lg mx-auto space-y-4">
          <div className="w-20 h-20 bg-quokka-100 border-2 border-quokka-300 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-sm">
            📑
          </div>
          <h3 className="font-display font-semibold text-xl text-quokka-950">
            No Notes Found
          </h3>
          <p className="text-sm text-quokka-600 font-medium leading-relaxed">
            No listings match your search criteria. Be the first student to publish study notes!
          </p>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-2 inline-flex items-center gap-2 py-3 px-6 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-coral-600" />
            <span>Create First Listing</span>
          </button>
        </div>
      ) : (
        /* Listing Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedListingId(item.id)}
              className="bg-cardbg rounded-3xl p-5 border border-quokka-200/80 shadow-soft hover:shadow-soft-hover hover:border-quokka-400 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                {/* Top Badge & Price Tag */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="bg-quokka-100 text-quokka-900 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3 text-quokka-600" />
                    {item.subject}
                  </span>

                  <span className="bg-sage-50 text-sage-600 border border-sage-400 font-display font-bold text-sm px-3 py-1 rounded-full">
                    ₱{item.price.toFixed(2)}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-display font-semibold text-quokka-950 text-base group-hover:text-coral-600 transition-colors line-clamp-2 mb-2">
                  {item.title}
                </h3>

                {/* Description Snippet */}
                <p className="text-xs text-quokka-600 font-medium line-clamp-2 mb-4 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Card Footer Info */}
              <div className="pt-3 border-t border-quokka-100 flex items-center justify-between text-xs text-quokka-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-quokka-400" />
                  <span className="truncate max-w-[100px]">{item.sellerName}</span>
                </div>

                {item.isPurchased ? (
                  <span className="bg-sage-100 text-sage-600 px-2.5 py-1 rounded-xl font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Purchased
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedListingId(item.id);
                    }}
                    className="py-1.5 px-3 rounded-xl bg-quokka-100 hover:bg-quokka-200 text-quokka-950 font-semibold flex items-center gap-1 border border-quokka-300 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-quokka-600" />
                    <span>Inspect & Buy</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Purchase Modal */}
      {selectedListingId && (
        <ListingDetailModal
          listingId={selectedListingId}
          onClose={() => setSelectedListingId(null)}
          onListingUpdated={fetchListings}
        />
      )}

      {/* Create Listing Modal */}
      {isCreateModalOpen && (
        <CreateListingModal
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setIsCreateModalOpen(false);
            fetchListings();
          }}
        />
      )}
    </div>
  );
}
