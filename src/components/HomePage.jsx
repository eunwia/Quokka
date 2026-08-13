import React from 'react';
import { UserPlus, LogIn, Sparkles, FileText, Brain, Trophy, ArrowRight } from 'lucide-react';

export default function HomePage({ onNavigateSignup, onNavigateLogin }) {
  return (
    <div className="space-y-12 py-4 animate-fade-in">
      {/* Hero Section */}
      <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft relative overflow-hidden">
        {/* Background Decorative Blob */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-quokka-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-coral-50/60 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Icon */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-quokka-100 border-2 border-quokka-300 rounded-3xl mx-auto flex items-center justify-center text-4xl sm:text-5xl shadow-sm mb-6 animate-bounce-gentle">
          🦘
        </div>

        {/* Website Title */}
        <h1 className="font-display font-extrabold text-4xl sm:text-6xl text-quokka-950 tracking-tight mb-4">
          Quokka
        </h1>

        {/* Tagline */}
        <p className="text-base sm:text-xl text-quokka-700 max-w-2xl mx-auto font-medium leading-relaxed mb-8">
          The world's happiest AI study quiz generator ☀️
          <br className="hidden sm:block" />
          Turn your notes, PDFs, images, and docs into interactive quizzes instantly.
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button
            type="button"
            onClick={onNavigateSignup}
            className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-coral-500 hover:bg-coral-600 active:bg-coral-700 text-white font-display font-semibold text-lg shadow-coral-glow flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:scale-105"
          >
            <UserPlus className="w-5 h-5" />
            <span>Sign Up Free</span>
          </button>

          <button
            type="button"
            onClick={onNavigateLogin}
            className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-quokka-100 hover:bg-quokka-200 text-quokka-950 font-display font-semibold text-lg border border-quokka-300 flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:scale-105"
          >
            <LogIn className="w-5 h-5 text-quokka-700" />
            <span>Log In</span>
          </button>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-cardbg rounded-3xl p-6 border border-quokka-200/80 shadow-soft text-center space-y-3">
          <div className="w-12 h-12 bg-quokka-100 text-quokka-700 rounded-2xl mx-auto flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-quokka-950">
            Upload Anything
          </h3>
          <p className="text-xs sm:text-sm text-quokka-600 font-medium leading-relaxed">
            Upload lecture notes, PDFs, Word documents, scanned textbook images, or raw text.
          </p>
        </div>

        <div className="bg-cardbg rounded-3xl p-6 border border-quokka-200/80 shadow-soft text-center space-y-3">
          <div className="w-12 h-12 bg-coral-100 text-coral-600 rounded-2xl mx-auto flex items-center justify-center">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-quokka-950">
            Instant AI Quizzes
          </h3>
          <p className="text-xs sm:text-sm text-quokka-600 font-medium leading-relaxed">
            Generate multiple-choice, true/false, and short-answer questions customized to your difficulty level.
          </p>
        </div>

        <div className="bg-cardbg rounded-3xl p-6 border border-quokka-200/80 shadow-soft text-center space-y-3">
          <div className="w-12 h-12 bg-sage-100 text-sage-600 rounded-2xl mx-auto flex items-center justify-center">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-quokka-950">
            Track Your Progress
          </h3>
          <p className="text-xs sm:text-sm text-quokka-600 font-medium leading-relaxed">
            Save quizzes to your personal dashboard, track scores over time, and retake them whenever you need to review.
          </p>
        </div>
      </div>
    </div>
  );
}
