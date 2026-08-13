import React, { useState, useRef } from 'react';
import { 
  X, UploadCloud, FileText, Image as ImageIcon, FileCode, Edit3, 
  Tag, DollarSign, AlertCircle, Sparkles, CheckCircle2 
} from 'lucide-react';

const SUBJECT_OPTIONS = [
  'Biology', 'History', 'Computer Science', 'Mathematics', 
  'Business', 'Law', 'Engineering', 'Medicine', 'General'
];

export default function CreateListingModal({ onClose, onSuccess }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('Biology');
  const [price, setPrice] = useState('35'); // Default ₱35 inside ₱20-₱50 range
  const [activeTab, setActiveTab] = useState('file'); // 'file' | 'text'
  const [pastedText, setPastedText] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const parsedPrice = parseFloat(price);

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters long';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    } else if (description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters long';
    }

    if (isNaN(parsedPrice) || parsedPrice < 20 || parsedPrice > 50) {
      newErrors.price = 'Price must be between ₱20.00 and ₱50.00';
    }

    if (activeTab === 'file' && !selectedFile) {
      newErrors.file = 'Please select a PDF, DOCX, or Image file to list';
    } else if (activeTab === 'text' && (!pastedText || pastedText.trim().length < 20)) {
      newErrors.file = 'Please enter at least 20 characters of study notes';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('subject', subject);
      formData.append('price', parsedPrice.toString());

      if (activeTab === 'file' && selectedFile) {
        formData.append('file', selectedFile);
      } else if (activeTab === 'text') {
        formData.append('textContent', pastedText.trim());
      }

      const res = await fetch('/api/marketplace/listings', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create listing');
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      setServerError(err.message || 'Failed to create listing');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Live earnings calculation (80% seller payout / 20% Quokka fee)
  const validPriceNum = !isNaN(parsedPrice) && parsedPrice >= 20 && parsedPrice <= 50 ? parsedPrice : 0;
  const sellerPayout = Math.round(validPriceNum * 0.80 * 100) / 100;
  const quokkaFee = Math.round(validPriceNum * 0.20 * 100) / 100;

  return (
    <div className="fixed inset-0 z-50 bg-quokka-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-cardbg rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-quokka-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-quokka-400 hover:text-quokka-900 hover:bg-quokka-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 pr-8">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📝</span>
            <h2 className="font-display font-bold text-2xl text-quokka-950 tracking-tight">
              Sell Study Notes
            </h2>
          </div>
          <p className="text-xs text-quokka-600 font-medium mt-1">
            Publish your reviewers or lecture notes to earn 80% on every sale!
          </p>
        </div>

        {/* Global Server Error Banner */}
        {serverError && (
          <div className="mb-5 p-4 rounded-2xl bg-coral-50 border border-coral-400 text-coral-600 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-coral-500 mt-0.5" />
            <p className="font-medium leading-relaxed">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* File vs Text Source Tab */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Source Note Material
            </label>
            <div className="flex gap-2 p-1 bg-warmbg rounded-xl border border-quokka-200 mb-3">
              <button
                type="button"
                onClick={() => setActiveTab('file')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'file'
                    ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                    : 'text-quokka-700 hover:text-quokka-950'
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload File (PDF/DOCX/Image)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('text')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'text'
                    ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                    : 'text-quokka-700 hover:text-quokka-950'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Paste Text Notes</span>
              </button>
            </div>

            {activeTab === 'file' ? (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedFile(e.target.files[0]);
                      if (errors.file) setErrors((prev) => ({ ...prev, file: '' }));
                    }
                  }}
                  accept=".pdf,.docx,image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full py-4 px-4 rounded-2xl border-2 border-dashed text-center transition-all cursor-pointer ${
                    selectedFile
                      ? 'border-sage-400 bg-sage-50 text-sage-600'
                      : errors.file
                      ? 'border-coral-400 bg-coral-50 text-coral-600'
                      : 'border-quokka-300 hover:border-quokka-400 bg-warmbg/50 text-quokka-800'
                  }`}
                >
                  <UploadCloud className="w-6 h-6 mx-auto mb-1 text-quokka-500" />
                  <span className="text-xs font-semibold block">
                    {selectedFile ? `Selected: ${selectedFile.name}` : 'Click to browse PDF, Word (.docx), or photo file'}
                  </span>
                </button>
                {errors.file && (
                  <p className="text-xs text-coral-600 font-medium mt-1 ml-1">• {errors.file}</p>
                )}
              </div>
            ) : (
              <div>
                <textarea
                  value={pastedText}
                  onChange={(e) => {
                    setPastedText(e.target.value);
                    if (errors.file) setErrors((prev) => ({ ...prev, file: '' }));
                  }}
                  placeholder="Paste your study notes here..."
                  rows={4}
                  className="w-full p-3.5 rounded-2xl bg-warmbg border border-quokka-200 text-quokka-950 text-xs outline-none focus:border-quokka-500"
                />
                {errors.file && (
                  <p className="text-xs text-coral-600 font-medium mt-1 ml-1">• {errors.file}</p>
                )}
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g. Complete Organic Chemistry Midterm Reviewer"
              className={`w-full px-4 py-3 rounded-2xl bg-warmbg border text-quokka-950 text-sm outline-none ${
                errors.title ? 'border-coral-500' : 'border-quokka-200 focus:border-quokka-500'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1">• {errors.title}</p>
            )}
          </div>

          {/* Subject & Price Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Subject Selector */}
            <div>
              <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
                Subject Tag
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-warmbg border border-quokka-200 text-quokka-950 text-xs font-semibold outline-none focus:border-quokka-500 cursor-pointer"
              >
                {SUBJECT_OPTIONS.filter((s) => s !== 'All').map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            {/* Price Field with Enforced Range (₱20-₱50) */}
            <div>
              <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
                Price (₱20 – ₱50 range)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-quokka-600 font-bold text-sm">
                  ₱
                </span>
                <input
                  type="number"
                  min="20"
                  max="50"
                  step="1"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
                  }}
                  placeholder="35"
                  className={`w-full pl-8 pr-4 py-3 rounded-2xl bg-warmbg border text-quokka-950 font-semibold text-sm outline-none ${
                    errors.price ? 'border-coral-500' : 'border-quokka-200 focus:border-quokka-500'
                  }`}
                />
              </div>
              {errors.price && (
                <p className="text-xs text-coral-600 font-medium mt-1 ml-1">• {errors.price}</p>
              )}
            </div>
          </div>

          {/* Live Earnings Calculator Breakdown */}
          <div className="p-3.5 rounded-2xl bg-warmbg border border-quokka-200 text-xs text-quokka-700 space-y-1">
            <div className="flex justify-between font-semibold">
              <span>Earnings Calculator:</span>
              <span className="text-quokka-950 font-bold">₱{validPriceNum.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Your Payout (80%):</span>
              <span className="text-sage-600 font-semibold">₱{sellerPayout.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Quokka Platform Commission (20%):</span>
              <span className="text-quokka-500 font-medium">₱{quokkaFee.toFixed(2)}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Briefly describe what key topics, formulas, or chapters are included..."
              rows={3}
              className={`w-full p-3.5 rounded-2xl bg-warmbg border text-quokka-950 text-xs outline-none ${
                errors.description ? 'border-coral-500' : 'border-quokka-200 focus:border-quokka-500'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1">• {errors.description}</p>
            )}
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-quokka-200">
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 rounded-2xl bg-warmbg text-quokka-800 font-semibold text-xs border border-quokka-200 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="py-3 px-6 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-quokka-800/30 border-t-quokka-800 rounded-full animate-spin" />
                  <span>Publishing Listing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-coral-600" />
                  <span>Publish Notes Listing</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
