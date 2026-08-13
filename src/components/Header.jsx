import React from 'react';

export default function Header({ onReset }) {
  return (
    <header className="sticky top-0 z-40 bg-warmbg/90 backdrop-blur-md border-b border-quokka-200/80 px-4 py-3 sm:px-8">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={onReset}>
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-quokka-100 border-2 border-quokka-300 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="text-2xl">🦘</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-quokka-950 tracking-tight">
                Quokka
              </h1>
              <span className="bg-quokka-200 text-quokka-800 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                MVP
              </span>
            </div>
            <p className="text-xs text-quokka-700 font-medium hidden sm:block">
              The world's happiest study quiz generator ☀️
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}
