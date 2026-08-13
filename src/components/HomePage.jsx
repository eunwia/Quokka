import React from 'react';
import { UserPlus, LogIn, FileText, Brain, Trophy } from 'lucide-react';
import quokkaLogo from '../assets/quokka_logo.png';

export default function HomePage({ onNavigateSignup, onNavigateLogin }) {
  return (
    <div className="space-y-12 py-4 animate-fade-in">
      {/* Hero Section */}
      <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft relative overflow-hidden">
        {/* Background Decorative Blob */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-quokka-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-coral-50/60 rounded-full blur-3xl pointer-events-none" />

        {/* Large Brand Logo (No text) */}
        <div className="w-48 sm:w-64 max-w-full mx-auto flex items-center justify-center mb-6 animate-bounce-gentle">
          <img src={quokkaLogo} alt="Quokka Logo" className="w-full h-auto object-contain drop-shadow-md" />
        </div>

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
            className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-coral-100 hover:bg-coral-200 text-quokka-950 font-display font-semibold text-lg border border-coral-400 flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:scale-105"
          >
            <UserPlus className="w-5 h-5 text-coral-600" />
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
          <h3 className="font-display font-semibold text-lg text-quokka-950">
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
          <h3 className="font-display font-semibold text-lg text-quokka-950">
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
          <h3 className="font-display font-semibold text-lg text-quokka-950">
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
