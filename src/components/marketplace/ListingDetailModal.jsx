import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  X, Tag, User, ShoppingCart, Download, Lock, CheckCircle2, 
  FileText, ShieldCheck, AlertCircle, RefreshCw, ExternalLink
} from 'lucide-react';

export default function ListingDetailModal({ listingId, onClose, onListingUpdated }) {
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Checkout step state
  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  const fetchListingDetail = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/marketplace/listings/${listingId}`, {
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setListing(data.listing);
      } else {
        setError(data.error || 'Failed to load listing details');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load listing details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (listingId) {
      fetchListingDetail();
    }
  }, [listingId]);

  const handleBuy = async () => {
    setIsBuying(true);
    setError('');
    try {
      const res = await fetch(`/api/marketplace/listings/${listingId}/buy`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setPurchaseSuccess(true);
        if (onListingUpdated) onListingUpdated();
        fetchListingDetail();
      } else {
        setError(data.error || 'Failed to process purchase');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to process purchase');
    } finally {
      setIsBuying(false);
    }
  };

  if (!listingId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-quokka-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-cardbg rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-quokka-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-quokka-400 hover:text-quokka-900 hover:bg-quokka-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isLoading ? (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-quokka-500 animate-spin mx-auto" />
            <p className="text-sm text-quokka-600 font-medium">Loading listing details...</p>
          </div>
        ) : error && !listing ? (
          <div className="py-8 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-coral-500 mx-auto" />
            <p className="text-sm font-semibold text-quokka-900">{error}</p>
            <button
              onClick={onClose}
              className="py-2 px-5 rounded-xl bg-quokka-200 text-quokka-950 font-semibold text-xs"
            >
              Close Window
            </button>
          </div>
        ) : listing ? (
          <div className="space-y-6">
            {/* Header Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
              <div className="flex items-center gap-2">
                <span className="bg-quokka-100 text-quokka-900 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-quokka-600" />
                  {listing.subject}
                </span>
                <span className="bg-warmbg text-quokka-700 text-xs font-medium px-3 py-1 rounded-full border border-quokka-200">
                  {listing.fileType.toUpperCase()} Format
                </span>
              </div>

              <div className="bg-sage-50 text-sage-600 border border-sage-400 font-display font-bold text-lg px-4 py-1.5 rounded-2xl">
                ₱{listing.price.toFixed(2)}
              </div>
            </div>

            {/* Title & Seller Info */}
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-quokka-950 leading-tight mb-2">
                {listing.title}
              </h2>
              <div className="flex items-center gap-4 text-xs text-quokka-600 font-medium">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-quokka-400" />
                  Listed by <strong>{listing.sellerName}</strong>
                </span>
                <span>•</span>
                <span>{listing.purchaseCount} purchases</span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-quokka-800 uppercase tracking-wider">
                Description:
              </label>
              <p className="text-xs sm:text-sm text-quokka-700 font-medium leading-relaxed bg-warmbg/40 p-4 rounded-2xl border border-quokka-200/80">
                {listing.description}
              </p>
            </div>

            {/* Content Preview Box (Excerpt Protection) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-quokka-800">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-quokka-600" />
                  Document Excerpt Preview:
                </span>
                <span className="text-[11px] text-quokka-500 font-normal">
                  (First page preview only)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-warmbg border border-quokka-300 font-mono text-xs text-quokka-900 space-y-2 max-h-48 overflow-y-auto leading-relaxed shadow-inner">
                <p>{listing.previewText}</p>
                {listing.previewText?.length >= 300 && (
                  <p className="text-quokka-500 italic text-[11px] border-t border-quokka-200 pt-2 mt-2">
                    🔒 Full document content locked. Purchase to download complete file.
                  </p>
                )}
              </div>
            </div>

            {/* Global Error Banner */}
            {error && (
              <div className="p-3 bg-coral-50 border border-coral-400 rounded-xl text-coral-600 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-coral-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Checkout / Action Area */}
            {isCheckoutStep ? (
              /* Mocked Checkout Confirmation Box */
              <div className="p-5 rounded-2xl bg-warmbg border border-quokka-300 space-y-4">
                <div className="flex items-center justify-between border-b border-quokka-200 pb-3">
                  <span className="font-semibold text-sm text-quokka-900">Checkout Summary</span>
                  <span className="text-xs font-mono text-quokka-800">
                    // TODO: integrate real payment gateway (GCash, PayMongo)
                  </span>
                </div>

                <div className="space-y-2 text-xs text-quokka-700">
                  <div className="flex justify-between">
                    <span>Note Title:</span>
                    <span className="font-semibold text-quokka-950">{listing.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-bold text-quokka-950 text-sm">₱{listing.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-quokka-500 pt-1 border-t border-quokka-200">
                    <span>Seller Payout (80%): ₱{(listing.price * 0.80).toFixed(2)}</span>
                    <span>Quokka Fee (20%): ₱{(listing.price * 0.20).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutStep(false)}
                    className="py-2.5 px-4 rounded-xl bg-cardbg text-quokka-800 text-xs font-semibold border border-quokka-300"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={isBuying}
                    onClick={handleBuy}
                    className="py-2.5 px-6 rounded-xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    {isBuying ? (
                      <>
                        <div className="w-4 h-4 border-2 border-quokka-800/30 border-t-quokka-800 rounded-full animate-spin" />
                        <span>Processing Payment...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-coral-600" />
                        <span>Confirm Mock Payment (₱{listing.price.toFixed(2)})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Standard Action Buttons */
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-quokka-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-warmbg hover:bg-quokka-100 text-quokka-800 text-xs font-semibold border border-quokka-200 transition-colors"
                >
                  Close
                </button>

                {listing.isOwned ? (
                  <span className="text-xs font-semibold text-quokka-700 bg-quokka-100 px-4 py-2.5 rounded-xl border border-quokka-300">
                    Your Listing (Seller View)
                  </span>
                ) : listing.isPurchased || purchaseSuccess ? (
                  <a
                    href={`/api/marketplace/download/${listing.id}`}
                    download
                    className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-sage-50 hover:bg-sage-100 border border-sage-400 text-sage-600 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="w-4 h-4 text-sage-600" />
                    <span>Download Full Note ({listing.fileName})</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCheckoutStep(true)}
                    className="w-full sm:w-auto py-3.5 px-7 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 text-coral-600" />
                    <span>Buy Now (₱{listing.price.toFixed(2)})</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
