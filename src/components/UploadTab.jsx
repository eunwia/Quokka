import React, { useState, useRef } from 'react';
import { FileText, Image as ImageIcon, FileCode, Edit3, UploadCloud, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import Mascot from './Mascot';

const SAMPLES = {
  biology: `Photosynthesis is the chemical process by which green plants, algae, and certain bacteria convert light energy, usually from the Sun, into chemical energy in the form of sugar or glucose. 

Key Stages of Photosynthesis:
1. Light-Dependent Reactions: Occur in the thylakoid membranes of chloroplasts. Chlorophyll absorbs sunlight and splits water molecules (H2O) into oxygen (O2), protons, and ATP/NADPH.
2. Light-Independent Reactions (Calvin Cycle): Occur in the stroma of chloroplasts. ATP and NADPH are used to fix carbon dioxide (CO2) into 3-carbon sugars (G3P), which eventually form glucose.

Chemical Equation:
6CO2 + 6H2O + Light Energy -> C6H12O6 + 6O2

Important Organelles:
- Chloroplast: Double-membraned organelle where photosynthesis takes place.
- Stomata: Microscopic pores on plant leaves that allow gas exchange (CO2 in, O2 out).`,

  history: `The Industrial Revolution began in Great Britain during the mid-18th century (around 1760) and rapidly transformed human society from agrarian economies to industrialized manufacturing.

Key Inventions & Factors:
1. The Steam Engine: Improved by James Watt in 1776, it powered factories, locomotives, and steamships.
2. The Spinning Jenny: Invented by James Hargreaves in 1764, revolutionizing textile production.
3. Abundant Coal and Iron Ore deposits in Britain provided essential energy and structural raw material.

Social & Economic Impacts:
- Urbanization: Rapid migration of workers from rural villages into growing manufacturing cities like Manchester and Birmingham.
- Rise of the Working Class & Factory System: Long work hours, child labor concerns, and eventually labor reform movements and trade unions.
- Global Trade Expansion: Transportation innovations enabled rapid distribution of goods worldwide.`
};

export default function UploadTab({ onTextConfirmed, onError }) {
  const [activeTab, setActiveTab] = useState('pdf'); // 'pdf' | 'docx' | 'image' | 'text'
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileUpload = async (file) => {
    if (!file) return;

    setLoading(true);
    const ext = file.name.split('.').pop().toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext)) {
      setLoadingMessage('Quokka is scanning your photo with OCR... 📷');
    } else if (ext === 'pdf') {
      setLoadingMessage('Reading and extracting PDF text... 📄');
    } else if (ext === 'docx') {
      setLoadingMessage('Parsing Word document content... 📝');
    } else {
      setLoadingMessage('Processing file... ⏳');
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse/file', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to extract text from file.');
      }

      onTextConfirmed({
        text: data.text,
        source: `${data.fileType} (${file.name})`,
      });
    } catch (err) {
      console.error(err);
      onError(err.message || 'Error processing file. Please check file format.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDirectTextSubmit = (e) => {
    e.preventDefault();
    if (!pastedText || pastedText.trim().length < 20) {
      onError('Please enter at least 20 characters of study notes to generate a quiz.');
      return;
    }

    onTextConfirmed({
      text: pastedText.trim(),
      source: 'Pasted Text Notes',
    });
  };

  const loadSample = (sampleKey) => {
    const sample = SAMPLES[sampleKey];
    setPastedText(sample);
    setActiveTab('text');
    onTextConfirmed({
      text: sample,
      source: `Sample Notes (${sampleKey === 'biology' ? 'Biology - Photosynthesis' : 'History - Industrial Revolution'})`
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Mascot */}
      <Mascot
        mood="happy"
        message="Hey there! Drop your study notes, PDF, Word doc, or photo below. I'll read it and build a custom quiz for you! ✨"
      />

      {/* Main Upload Box */}
      <div className="quokka-card p-6 sm:p-8">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-quokka-200 pb-4">
          <button
            onClick={() => setActiveTab('pdf')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'pdf'
                ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                : 'bg-quokka-100 text-quokka-900 hover:bg-quokka-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            PDF File
          </button>

          <button
            onClick={() => setActiveTab('docx')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'docx'
                ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                : 'bg-quokka-100 text-quokka-900 hover:bg-quokka-200'
            }`}
          >
            <FileCode className="w-4 h-4" />
            Word (.docx)
          </button>

          <button
            onClick={() => setActiveTab('image')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'image'
                ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                : 'bg-quokka-100 text-quokka-900 hover:bg-quokka-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Photo / Image (OCR)
          </button>

          <button
            onClick={() => setActiveTab('text')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'text'
                ? 'bg-quokka-200 text-quokka-950 border border-quokka-400 shadow-sm'
                : 'bg-quokka-100 text-quokka-900 hover:bg-quokka-200'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            Type / Paste Text
          </button>
        </div>

        {/* Tab Content Areas */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-quokka-100 rounded-full flex items-center justify-center animate-bounce-gentle">
              <Loader2 className="w-8 h-8 text-quokka-600 animate-spin" />
            </div>
            <p className="text-sm font-semibold text-quokka-800 animate-pulse">
              {loadingMessage}
            </p>
          </div>
        ) : activeTab === 'text' ? (
          <form onSubmit={handleDirectTextSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-quokka-800 uppercase tracking-wider mb-2">
                Paste your notes, textbook summaries, or lecture slides:
              </label>
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste study material here... (e.g. Chapter 4 Cellular Respiration notes)"
                rows={8}
                className="w-full p-4 rounded-2xl border-2 border-quokka-200 focus:border-quokka-500 focus:ring-4 focus:ring-quokka-200 text-sm text-quokka-900 bg-warmbg/50 outline-none transition-all placeholder:text-quokka-400"
              />
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-quokka-600 font-medium">
                {pastedText.length} characters entered
              </span>
              <button type="submit" className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Confirm Study Text
              </button>
            </div>
          </form>
        ) : (
          /* File Upload Drag & Drop Box for PDF, DOCX, and Image */
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-3 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-quokka-500 bg-quokka-100/80 scale-[1.01]'
                : 'border-quokka-300 hover:border-quokka-400 bg-quokka-50/50 hover:bg-quokka-100/40'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept={
                activeTab === 'pdf'
                  ? '.pdf,application/pdf'
                  : activeTab === 'docx'
                  ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                  : 'image/*'
              }
              className="hidden"
            />
            <div className="w-16 h-16 bg-quokka-200 text-quokka-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
              {activeTab === 'pdf' ? (
                <FileText className="w-8 h-8" />
              ) : activeTab === 'docx' ? (
                <FileCode className="w-8 h-8" />
              ) : (
                <ImageIcon className="w-8 h-8" />
              )}
            </div>

            <h3 className="font-display font-semibold text-quokka-900 text-lg mb-1">
              Click to select or drag & drop your {activeTab.toUpperCase()} file
            </h3>
            <p className="text-xs text-quokka-600 mb-4">
              {activeTab === 'pdf' && 'Extracts clean text directly from PDF slides or documents.'}
              {activeTab === 'docx' && 'Reads Microsoft Word (.docx) documents effortlessly.'}
              {activeTab === 'image' && 'OCR automatically extracts text from photos of handwritten notes or textbook pages.'}
            </p>

            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white text-quokka-800 text-xs font-bold rounded-xl border border-quokka-300 shadow-sm">
              <UploadCloud className="w-4 h-4 text-quokka-600" />
              Browse Computer File
            </span>
          </div>
        )}

        {/* Quick Sample Selector */}
        <div className="mt-8 pt-6 border-t border-quokka-200/60">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-coral-500" />
            <span className="text-xs font-bold text-quokka-800 uppercase tracking-wider">
              Want a quick test? Try a sample study note:
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => loadSample('biology')}
              className="px-3.5 py-2 rounded-xl bg-warmbg hover:bg-quokka-200 border border-quokka-300 text-xs font-semibold text-quokka-800 transition-colors flex items-center gap-1.5"
            >
              🌱 Biology: Photosynthesis & Chloroplasts
            </button>
            <button
              onClick={() => loadSample('history')}
              className="px-3.5 py-2 rounded-xl bg-warmbg hover:bg-quokka-200 border border-quokka-300 text-xs font-semibold text-quokka-800 transition-colors flex items-center gap-1.5"
            >
              ⚙️ History: Industrial Revolution Inventions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
