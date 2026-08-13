import React, { useState, useEffect } from 'react';
import { ShoppingBag, Download, Tag, User, Clock, RefreshCw, FileText } from 'lucide-react';

export default function MyPurchasesPage({ onNavigateMarketplace, onError }) {
  const [purchases, setPurchases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPurchases = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/marketplace/my-purchases', { credentials: 'include' });
      const data = await res.json();

      if (res.ok && data.success) {
        setPurchases(data.purchases || []);
      } else {
        if (onError) onError(data.error || 'Failed to load your purchases');
      }
    } catch (err) {
      console.error(err);
      if (onError) onError('Failed to load your purchases');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-cardbg rounded-3xl p-6 sm:p-8 border border-quokka-200/80 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-3xl">📥</span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-quokka-950 tracking-tight">
              My Purchases
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-quokka-600 font-medium mt-1">
            Access and download your purchased study notes anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateMarketplace}
          className="py-3 px-5 rounded-2xl bg-quokka-200 hover:bg-quokka-300 text-quokka-950 font-semibold text-sm border border-quokka-300 transition-colors shrink-0"
        >
          Browse Marketplace
        </button>
      </div>

      {/* Purchases List */}
      {isLoading ? (
        <div className="bg-cardbg rounded-3xl p-12 text-center border border-quokka-200/80 shadow-soft space-y-3">
          <RefreshCw className="w-8 h-8 text-quokka-500 animate-spin mx-auto" />
          <p className="text-sm text-quokka-600 font-medium">Loading your purchases...</p>
        </div>
      ) : purchases.length === 0 ? (
        <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft max-w-lg mx-auto space-y-4">
          <div className="w-20 h-20 bg-quokka-100 border-2 border-quokka-300 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-sm">
            🛍️
          </div>
          <h3 className="font-display font-semibold text-xl text-quokka-950">
            No Purchases Yet
          </h3>
          <p className="text-sm text-quokka-600 font-medium leading-relaxed">
            You haven't bought any study notes yet. Visit the Notes Marketplace to discover top student reviewers!
          </p>
          <button
            type="button"
            onClick={onNavigateMarketplace}
            className="mt-2 inline-flex items-center gap-2 py-3 px-6 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-coral-600" />
            <span>Explore Notes Marketplace</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {purchases.map((item) => (
            <div
              key={item.transactionId}
              className="bg-cardbg rounded-3xl p-5 border border-quokka-200/80 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="bg-quokka-100 text-quokka-900 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {item.subject}
                  </span>
                  <span className="text-xs font-semibold text-sage-600 bg-sage-50 px-2.5 py-0.5 rounded-full border border-sage-400">
                    Paid ₱{item.pricePaid.toFixed(2)}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-lg text-quokka-950">
                  {item.title}
                </h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-quokka-600 font-medium">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-quokka-400" />
                    Seller: <strong>{item.sellerName}</strong>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-quokka-400" />
                    Purchased {formatDate(item.purchasedAt)}
                  </span>
                </div>
              </div>

              {/* Download Button */}
              <a
                href={item.downloadUrl}
                download
                className="py-3 px-5 rounded-2xl bg-sage-50 hover:bg-sage-100 border border-sage-400 text-sage-600 font-semibold text-xs flex items-center justify-center gap-2 transition-all shrink-0 w-full sm:w-auto"
              >
                <Download className="w-4 h-4 text-sage-600" />
                <span>Download Note ({item.fileName})</span>
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
