import React, { useState, useEffect } from 'react';
import { 
  Package, DollarSign, ShoppingBag, Plus, Trash2, Power, 
  Tag, RefreshCw, FileText, CheckCircle2, AlertCircle
} from 'lucide-react';
import CreateListingModal from './CreateListingModal';

export default function MyListingsPage({ onError }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [updatingId, setDeletingId] = useState(null);

  const fetchMyListings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/marketplace/my-listings', { credentials: 'include' });
      const resData = await res.json();

      if (res.ok && resData.success) {
        setData(resData);
      } else {
        if (onError) onError(resData.error || 'Failed to load your listings');
      }
    } catch (err) {
      console.error(err);
      if (onError) onError('Failed to load your listings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleToggleActive = async (listingId, currentStatus) => {
    try {
      const res = await fetch(`/api/marketplace/my-listings/${listingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ active: !currentStatus })
      });
      if (res.ok) {
        fetchMyListings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      const res = await fetch(`/api/marketplace/my-listings/${listingId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        fetchMyListings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const summary = data?.summary || { totalListings: 0, totalSalesCount: 0, grandTotalEarned: 0 };
  const listings = data?.listings || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner & Stats */}
      <div className="bg-cardbg rounded-3xl p-6 sm:p-8 border border-quokka-200/80 shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-3xl">🏷️</span>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-quokka-950 tracking-tight">
                My Listings (Seller Dashboard)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-quokka-600 font-medium mt-1">
              Manage your study notes for sale, track purchases, and check your net earnings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="py-3 px-5 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-5 h-5 text-coral-600" />
            <span>List New Notes</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-quokka-200">
          <div className="bg-warmbg p-4 rounded-2xl border border-quokka-200 space-y-1">
            <span className="text-xs font-semibold text-quokka-600 uppercase tracking-wider">Active Listings</span>
            <div className="text-2xl font-display font-bold text-quokka-950">{summary.totalListings}</div>
          </div>

          <div className="bg-warmbg p-4 rounded-2xl border border-quokka-200 space-y-1">
            <span className="text-xs font-semibold text-quokka-600 uppercase tracking-wider">Total Purchases</span>
            <div className="text-2xl font-display font-bold text-quokka-950">{summary.totalSalesCount} copies</div>
          </div>

          <div className="bg-sage-50 p-4 rounded-2xl border border-sage-400 space-y-1">
            <span className="text-xs font-semibold text-sage-600 uppercase tracking-wider">Net Earned (80% Payout)</span>
            <div className="text-2xl font-display font-bold text-sage-600">₱{summary.grandTotalEarned.toFixed(2)}</div>
            <p className="text-[10px] text-sage-600 opacity-80">(Quokka keeps 20% commission)</p>
          </div>
        </div>
      </div>

      {/* Listings Table / Cards */}
      {isLoading ? (
        <div className="bg-cardbg rounded-3xl p-12 text-center border border-quokka-200/80 shadow-soft space-y-3">
          <RefreshCw className="w-8 h-8 text-quokka-500 animate-spin mx-auto" />
          <p className="text-sm text-quokka-600 font-medium">Loading your listings...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft max-w-lg mx-auto space-y-4">
          <div className="w-20 h-20 bg-quokka-100 border-2 border-quokka-300 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-sm">
            🏷️
          </div>
          <h3 className="font-display font-semibold text-xl text-quokka-950">
            No Active Listings
          </h3>
          <p className="text-sm text-quokka-600 font-medium leading-relaxed">
            You haven't listed any study notes for sale yet. Turn your lecture notes into extra cash!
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-cardbg rounded-3xl p-5 border border-quokka-200/80 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="bg-quokka-100 text-quokka-900 text-xs font-semibold px-3 py-1 rounded-full">
                    {item.subject}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    item.active ? 'bg-sage-50 text-sage-600 border-sage-400' : 'bg-warmbg text-quokka-500 border-quokka-300'
                  }`}>
                    {item.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-quokka-950 text-base line-clamp-2 mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-quokka-600 line-clamp-2 mb-4 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Earnings & Actions */}
              <div className="pt-3 border-t border-quokka-100 space-y-3">
                <div className="flex items-center justify-between text-xs text-quokka-700 font-medium">
                  <span>Price: <strong className="text-quokka-950">₱{item.price.toFixed(2)}</strong></span>
                  <span>Sales: <strong className="text-quokka-950">{item.purchaseCount} copies</strong></span>
                  <span>Earned: <strong className="text-sage-600">₱{item.totalEarned.toFixed(2)}</strong></span>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(item.id, item.active)}
                    className="py-1.5 px-3 rounded-xl bg-warmbg hover:bg-quokka-100 text-quokka-800 font-semibold text-xs border border-quokka-200 flex items-center gap-1 transition-colors"
                  >
                    <Power className="w-3.5 h-3.5 text-quokka-500" />
                    <span>{item.active ? 'Deactivate' : 'Activate'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteListing(item.id)}
                    className="p-2 rounded-xl text-quokka-400 hover:text-coral-600 hover:bg-coral-50 transition-colors cursor-pointer"
                    title="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Listing Modal */}
      {isCreateModalOpen && (
        <CreateListingModal
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setIsCreateModalOpen(false);
            fetchMyListings();
          }}
        />
      )}
    </div>
  );
}
