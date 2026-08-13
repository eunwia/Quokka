import React from 'react';

/**
 * Quokka Mascot Component with dynamic expressions and speech bubbles.
 */
export default function Mascot({ mood = 'happy', message = null, className = '' }) {
  // Mood types: 'happy', 'thinking', 'cheering', 'studying', 'excited'

  const getExpression = () => {
    switch (mood) {
      case 'thinking':
        return (
          <g id="eyes">
            {/* Looking up thoughtfully */}
            <circle cx="38" cy="40" r="4" fill="#341D0E" />
            <circle cx="62" cy="40" r="4" fill="#341D0E" />
            <circle cx="39" cy="38" r="1.5" fill="#FFFFFF" />
            <circle cx="63" cy="38" r="1.5" fill="#FFFFFF" />
            {/* Thinking eyebrow */}
            <path d="M 32 32 Q 38 29 44 33" stroke="#57351D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'cheering':
      case 'excited':
        return (
          <g id="eyes">
            {/* Happy closed arc eyes ^ ^ */}
            <path d="M 32 42 Q 38 34 44 42" stroke="#341D0E" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M 56 42 Q 62 34 68 42" stroke="#341D0E" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'studying':
        return (
          <g id="eyes">
            {/* Focused eyes behind glasses */}
            <circle cx="38" cy="42" r="3.5" fill="#341D0E" />
            <circle cx="62" cy="42" r="3.5" fill="#341D0E" />
            {/* Glasses */}
            <circle cx="38" cy="42" r="8" stroke="#341D0E" strokeWidth="2" fill="rgba(255,255,255,0.4)" />
            <circle cx="62" cy="42" r="8" stroke="#341D0E" strokeWidth="2" fill="rgba(255,255,255,0.4)" />
            <line x1="46" y1="42" x2="54" y2="42" stroke="#341D0E" strokeWidth="2" />
          </g>
        );
      case 'happy':
      default:
        return (
          <g id="eyes">
            {/* Sparkly happy eyes */}
            <circle cx="37" cy="42" r="4.5" fill="#341D0E" />
            <circle cx="63" cy="42" r="4.5" fill="#341D0E" />
            <circle cx="38.5" cy="40" r="1.8" fill="#FFFFFF" />
            <circle cx="64.5" cy="40" r="1.8" fill="#FFFFFF" />
          </g>
        );
    }
  };

  return (
    <div className={`flex flex-col sm:flex-row items-center gap-3 ${className}`}>
      <div className="relative group">
        <svg
          viewBox="0 0 100 100"
          className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md transition-transform duration-300 hover:scale-105"
        >
          {/* Ears */}
          <circle cx="22" cy="22" r="13" fill="#A06D3B" />
          <circle cx="22" cy="22" r="8" fill="#F4E3CB" />
          <circle cx="78" cy="22" r="13" fill="#A06D3B" />
          <circle cx="78" cy="22" r="8" fill="#F4E3CB" />

          {/* Head */}
          <ellipse cx="50" cy="48" rx="34" ry="30" fill="#C89355" />
          
          {/* Muzzle */}
          <ellipse cx="50" cy="54" rx="20" ry="15" fill="#FDF2E6" />

          {/* Cheeks */}
          <circle cx="28" cy="52" r="6" fill="#FF8A75" opacity="0.5" />
          <circle cx="72" cy="52" r="6" fill="#FF8A75" opacity="0.5" />

          {/* Eyes */}
          {getExpression()}

          {/* Nose */}
          <ellipse cx="50" cy="49" rx="5" ry="3.5" fill="#341D0E" />

          {/* Big Quokka Smile */}
          <path
            d="M 40 56 Q 50 67 60 56"
            stroke="#341D0E"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cute leaf or pencil behind ear */}
          {mood === 'studying' && (
            <path d="M 74 16 L 86 10 L 88 16 Z" fill="#FFD166" stroke="#341D0E" strokeWidth="1" />
          )}
        </svg>

        {/* Small badge */}
        <span className="absolute -bottom-1 -right-1 bg-coral-100 border border-coral-400 text-coral-800 text-[10px] font-semibold px-1.5 py-0.5 rounded-full shadow">
          {mood === 'cheering' ? '🎉' : mood === 'studying' ? '📚' : '✨'}
        </span>
      </div>

      {message && (
        <div className="relative bg-white border-2 border-quokka-200 rounded-2xl p-3 sm:p-4 shadow-soft max-w-sm">
          <div className="hidden sm:block absolute -left-2 top-5 w-4 h-4 bg-white border-b-2 border-l-2 border-quokka-200 transform rotate-45"></div>
          <p className="text-xs sm:text-sm font-medium text-quokka-900 leading-snug">
            {message}
          </p>
        </div>
      )}
    </div>
  );
}
