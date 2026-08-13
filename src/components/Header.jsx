import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LogIn, UserPlus, LogOut, BookOpen, PlusCircle, User, 
  ShoppingBag, Tag, Download, Menu, X, ChevronDown, Sparkles 
} from 'lucide-react';
import quokkaLogo from '../assets/quokka_logo.png';

export default function Header({ 
  currentStep, 
  onNavigateHome,
  onNavigateLogin, 
  onNavigateSignup, 
  onNavigateDashboard, 
  onNavigateCreateQuiz,
  onNavigateMarketplace,
  onNavigateMyListings,
  onNavigateMyPurchases
}) {
  const { user, isAuthenticated, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    setIsUserDropdownOpen(false);
    setIsMobileMenuOpen(false);
    await logout();
    if (onNavigateHome) onNavigateHome();
  };

  const handleLogoClick = () => {
    setIsMobileMenuOpen(false);
    if (isAuthenticated) {
      if (onNavigateDashboard) onNavigateDashboard();
    } else {
      if (onNavigateHome) onNavigateHome();
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItemClass = (stepName) =>
    `py-2 px-3 sm:px-3.5 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
      currentStep === stepName
        ? 'bg-quokka-200 text-quokka-950 shadow-sm border border-quokka-300'
        : 'text-quokka-800 hover:bg-quokka-100 hover:text-quokka-950'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-warmbg/90 backdrop-blur-md border-b border-quokka-200/80 px-4 py-3 sm:px-8">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={handleLogoClick}>
          <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center group-hover:scale-105 transition-transform">
            <img src={quokkaLogo} alt="Quokka Logo" className="w-full h-full object-contain" />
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
          </div>
        </div>

        {/* Desktop Navigation Bar */}
        {isAuthenticated ? (
          <nav className="hidden md:flex items-center gap-1 bg-warmbg p-1 rounded-2xl border border-quokka-200">
            {/* Quiz Navigation */}
            <button
              type="button"
              onClick={onNavigateCreateQuiz}
              className={navItemClass('upload')}
            >
              <Sparkles className="w-4 h-4 text-coral-600" />
              <span>Quiz</span>
            </button>

            {/* Marketplace Navigation */}
            <button
              type="button"
              onClick={onNavigateMarketplace}
              className={navItemClass('marketplace')}
            >
              <ShoppingBag className="w-4 h-4 text-quokka-600" />
              <span>Marketplace</span>
            </button>

            {/* My Quizzes Dashboard */}
            <button
              type="button"
              onClick={onNavigateDashboard}
              className={navItemClass('dashboard')}
            >
              <BookOpen className="w-4 h-4 text-quokka-600" />
              <span>My Quizzes</span>
            </button>

            {/* My Listings */}
            <button
              type="button"
              onClick={onNavigateMyListings}
              className={navItemClass('my-listings')}
            >
              <Tag className="w-4 h-4 text-quokka-600" />
              <span>My Listings</span>
            </button>
          </nav>
        ) : null}

        {/* Right Actions / User Dropdown */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              {/* User Menu Avatar Trigger */}
              <button
                type="button"
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="py-2 px-3.5 rounded-xl bg-quokka-100 hover:bg-quokka-200 border border-quokka-300 text-quokka-950 font-display font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-quokka-300 flex items-center justify-center text-xs font-bold text-quokka-900">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span>{user?.name}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-quokka-600 transition-transform ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isUserDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-cardbg border border-quokka-200 rounded-2xl shadow-xl py-2 space-y-1 z-50 animate-fade-in">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      onNavigateMyListings();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-quokka-800 hover:bg-quokka-100 flex items-center gap-2 transition-colors"
                  >
                    <Tag className="w-4 h-4 text-quokka-600" />
                    <span>My Listings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      onNavigateMyPurchases();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-quokka-800 hover:bg-quokka-100 flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 text-quokka-600" />
                    <span>My Purchases</span>
                  </button>

                  <div className="border-t border-quokka-100 my-1" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-coral-600 hover:bg-coral-50 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Unauthenticated Nav Buttons */}
              <button
                type="button"
                onClick={onNavigateLogin}
                className={`py-2 px-3.5 sm:px-4 rounded-xl font-display font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentStep === 'login'
                    ? 'bg-quokka-200 text-quokka-950 border border-quokka-300'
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

        {/* Mobile Hamburger Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl bg-quokka-100 text-quokka-900 border border-quokka-200"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Collapse Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden pt-3 pb-2 border-t border-quokka-200/80 mt-3 space-y-2 animate-fade-in">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateCreateQuiz();
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center gap-2 ${
                  currentStep === 'upload' ? 'bg-quokka-200 text-quokka-950' : 'text-quokka-800 hover:bg-quokka-100'
                }`}
              >
                <Sparkles className="w-4 h-4 text-coral-600" />
                <span>Quiz (Create & Study)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateMarketplace();
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center gap-2 ${
                  currentStep === 'marketplace' ? 'bg-quokka-200 text-quokka-950' : 'text-quokka-800 hover:bg-quokka-100'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-quokka-600" />
                <span>Notes Marketplace</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateDashboard();
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center gap-2 ${
                  currentStep === 'dashboard' ? 'bg-quokka-200 text-quokka-950' : 'text-quokka-800 hover:bg-quokka-100'
                }`}
              >
                <BookOpen className="w-4 h-4 text-quokka-600" />
                <span>My Quizzes</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateMyListings();
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center gap-2 ${
                  currentStep === 'my-listings' ? 'bg-quokka-200 text-quokka-950' : 'text-quokka-800 hover:bg-quokka-100'
                }`}
              >
                <Tag className="w-4 h-4 text-quokka-600" />
                <span>My Listings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateMyPurchases();
                }}
                className={`w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center gap-2 ${
                  currentStep === 'my-purchases' ? 'bg-quokka-200 text-quokka-950' : 'text-quokka-800 hover:bg-quokka-100'
                }`}
              >
                <Download className="w-4 h-4 text-quokka-600" />
                <span>My Purchases</span>
              </button>

              <div className="border-t border-quokka-200 pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left py-2.5 px-4 rounded-xl font-semibold text-xs text-coral-600 hover:bg-coral-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out ({user?.name})</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateLogin();
                }}
                className="flex-1 py-2.5 rounded-xl bg-warmbg border border-quokka-200 text-quokka-950 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onNavigateSignup();
                }}
                className="flex-1 py-2.5 rounded-xl bg-coral-100 border border-coral-400 text-quokka-950 font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-coral-600" />
                <span>Sign Up</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
