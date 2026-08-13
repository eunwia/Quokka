import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, LogOut, BookOpen, PlusCircle, User } from 'lucide-react';

export default function Header({ 
  onReset, 
  currentStep, 
  onNavigateHome,
  onNavigateLogin, 
  onNavigateSignup, 
  onNavigateDashboard, 
  onNavigateCreateQuiz 
}) {
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    if (onNavigateHome) onNavigateHome();
  };

  const handleLogoClick = () => {
    if (isAuthenticated) {
      if (onNavigateDashboard) onNavigateDashboard();
    } else {
      if (onNavigateHome) onNavigateHome();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-warmbg/90 backdrop-blur-md border-b border-quokka-200/80 px-4 py-3 sm:px-8">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={handleLogoClick}>
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-quokka-100 border-2 border-quokka-300 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="text-2xl">🦘</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-quokka-950 tracking-tight">
                Quokka
              </h1>
              <span className="bg-quokka-200 text-quokka-800 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                Study AI
              </span>
            </div>
            <p className="text-xs text-quokka-700 font-medium hidden sm:block">
              The world's happiest study quiz generator ☀️
            </p>
          </div>
        </div>

        {/* Auth & Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <>
              {/* My Quizzes Dashboard Link */}
              <button
                type="button"
                onClick={onNavigateDashboard}
                className={`py-2 px-3 sm:px-4 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 'dashboard'
                    ? 'bg-quokka-200 text-quokka-950 shadow-sm'
                    : 'bg-warmbg hover:bg-quokka-100 text-quokka-800 border border-quokka-200'
                }`}
              >
                <BookOpen className="w-4 h-4 text-quokka-600" />
                <span>My Quizzes</span>
              </button>

              {/* Create Quiz Button */}
              <button
                type="button"
                onClick={onNavigateCreateQuiz}
                className="py-2 px-3 sm:px-4 rounded-xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-coral-600" />
                <span className="hidden sm:inline">New Quiz</span>
              </button>

              {/* User Avatar Badge & Logout */}
              <div className="h-6 w-px bg-quokka-200/80 mx-1 hidden sm:block" />

              <div className="flex items-center gap-2">
                <span className="hidden md:flex items-center gap-1.5 text-xs font-bold text-quokka-800 bg-quokka-100 px-3 py-1.5 rounded-xl border border-quokka-200">
                  <User className="w-3.5 h-3.5 text-quokka-500" />
                  {user?.name}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-2 px-3 rounded-xl bg-warmbg hover:bg-coral-50 text-quokka-700 hover:text-coral-600 border border-quokka-200 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Unauthenticated Nav Buttons */}
              <button
                type="button"
                onClick={onNavigateLogin}
                className={`py-2 px-3.5 sm:px-4 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 'login'
                    ? 'bg-quokka-200 text-quokka-950 shadow-sm'
                    : 'bg-warmbg hover:bg-quokka-100 text-quokka-800 border border-quokka-200'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
              </button>

              <button
                type="button"
                onClick={onNavigateSignup}
                className={`py-2 px-3.5 sm:px-4 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 'signup'
                    ? 'bg-coral-200 text-quokka-950 border border-coral-400'
                    : 'bg-coral-100 hover:bg-coral-200 text-quokka-950 border border-coral-400'
                }`}
              >
                <UserPlus className="w-4 h-4 text-coral-600" />
                <span>Sign Up</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
