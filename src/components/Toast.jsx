import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-gentle">
      <div className="bg-coral-50 border-2 border-coral-400 text-coral-900 rounded-2xl p-4 shadow-xl flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-coral-600 shrink-0 mt-0.5" />
        <div className="flex-1 text-xs sm:text-sm font-semibold leading-relaxed">
          {message}
        </div>
        <button
          onClick={onClose}
          className="text-coral-600 hover:text-coral-950 p-1 rounded-lg hover:bg-coral-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
