import React, { useState } from 'react';
import { Key, X, Check, ExternalLink, ShieldCheck } from 'lucide-react';

export default function ApiKeyModal({ isOpen, onClose, onSaveKey, currentKey }) {
  const [keyInput, setKeyInput] = useState(currentKey || '');

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveKey(keyInput.trim());
    onClose();
  };

  const handleClear = () => {
    setKeyInput('');
    onSaveKey('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl border-2 border-quokka-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-quokka-500 hover:text-quokka-800 p-1.5 rounded-full hover:bg-quokka-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-quokka-100 text-quokka-700 rounded-2xl flex items-center justify-center border-2 border-quokka-300">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-quokka-950">
              Anthropic Claude API Key
            </h3>
            <p className="text-xs text-quokka-600 font-medium">
              Optional custom key configuration
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-3.5 bg-quokka-50 border border-quokka-200 rounded-2xl text-xs text-quokka-800 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-quokka-900">
              <ShieldCheck className="w-4 h-4 text-sage-600" />
              Direct Claude 3.5 Sonnet Integration
            </div>
            <p className="leading-relaxed">
              Quokka uses Claude to generate high quality quiz questions. If no key is set, Quokka automatically runs using the smart default AI quiz engine!
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-quokka-800 uppercase tracking-wider mb-2">
                Your Anthropic API Key (`sk-ant-...`):
              </label>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="sk-ant-api..."
                className="w-full p-3.5 rounded-2xl border-2 border-quokka-200 focus:border-quokka-500 focus:ring-4 focus:ring-quokka-200 text-sm font-mono text-quokka-900 outline-none transition-all"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              {currentKey && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-bold text-coral-600 hover:text-coral-800"
                >
                  Remove Saved Key
                </button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary text-xs px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs px-5 py-2 flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Key
                </button>
              </div>
            </div>
          </form>

          <div className="pt-2 text-center">
            <a
              href="https://console.anthropic.com/settings/keys"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-quokka-600 hover:text-quokka-900 inline-flex items-center gap-1 underline"
            >
              Get an Anthropic API key here <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
