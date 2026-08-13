import React, { useState } from 'react';
import { Edit2, CheckCircle2, ArrowRight, Trash2, FileText, AlertCircle } from 'lucide-react';
import Mascot from './Mascot';

export default function PreviewEditor({ textData, onConfirm, onBack, onUpdateText }) {
  const [text, setText] = useState(textData.text || '');
  const [isEditing, setIsEditing] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const handleTextChange = (e) => {
    const newText = e.target.value;
    setText(newText);
    onUpdateText(newText);
  };

  const isShort = wordCount < 15;

  return (
    <div className="space-y-6">
      <Mascot
        mood="studying"
        message="Here is the extracted text from your notes! Read through to catch any typos or trim parts you don't want tested."
      />

      <div className="quokka-card p-6 sm:p-8">
        {/* Source Badge & Stats */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-quokka-200">
          <div className="flex items-center gap-2">
            <span className="bg-quokka-200 text-quokka-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Source: {textData.source || 'Uploaded Notes'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-quokka-700">
            <span><strong>{wordCount}</strong> words</span>
            <span>•</span>
            <span><strong>{charCount}</strong> characters</span>
          </div>
        </div>

        {/* Short Text Warning */}
        {isShort && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              Your text is quite short ({wordCount} words). For best quiz questions, feel free to add more notes or text!
            </span>
          </div>
        )}

        {/* Text Area / Editable Preview */}
        <div className="relative mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-quokka-800 uppercase tracking-wider">
              Confirmed Extracted Notes:
            </label>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="text-xs font-semibold text-quokka-700 hover:text-quokka-900 flex items-center gap-1 bg-quokka-100 px-2.5 py-1 rounded-lg"
            >
              <Edit2 className="w-3.5 h-3.5" />
              {isEditing ? 'Done Editing' : 'Edit Text'}
            </button>
          </div>

          <textarea
            value={text}
            onChange={handleTextChange}
            rows={10}
            className="w-full p-4 rounded-2xl border-2 border-quokka-200 focus:border-quokka-500 focus:ring-4 focus:ring-quokka-200 text-sm text-quokka-900 bg-warmbg/40 font-mono leading-relaxed outline-none transition-all"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
          >
            ← Upload Different Material
          </button>

          <button
            type="button"
            disabled={!text.trim() || isShort}
            onClick={() => onConfirm(text)}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 ${
              !text.trim() || isShort ? 'bg-quokka-300 text-quokka-600 cursor-not-allowed px-6 py-3 rounded-xl font-bold' : 'btn-coral'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Confirm & Select Settings
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
