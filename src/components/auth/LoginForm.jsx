import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, LogIn, Sparkles, Mail, Lock, AlertCircle } from 'lucide-react';
import quokkaLogo from '../../assets/quokka_logo.png';

export default function LoginForm({ onNavigateSignup, onNavigateForgotPassword, onSuccess }) {
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      await login({
        email: formData.email,
        password: formData.password
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setServerError(err.message || 'Email or password is incorrect');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="bg-cardbg rounded-3xl p-6 sm:p-8 shadow-soft border border-quokka-200/80">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-32 sm:w-40 mx-auto flex items-center justify-center mb-3">
            <img src={quokkaLogo} alt="Quokka Logo" className="w-full h-auto object-contain drop-shadow-sm" />
          </div>
          <h2 className="font-display font-bold text-2xl text-quokka-950 tracking-tight">
            Welcome Back!
          </h2>
          <p className="text-sm text-quokka-600 font-medium mt-1">
            Log in to access your saved quizzes & study history.
          </p>
        </div>

        {/* Global Server Error Banner */}
        {serverError && (
          <div className="mb-5 p-4 rounded-2xl bg-coral-50 border border-coral-400 text-coral-600 text-sm flex items-start gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-coral-500 shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-quokka-400">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="student@quokka.edu"
                className={`w-full pl-11 pr-4 py-3 rounded-2xl bg-warmbg border text-quokka-900 placeholder-quokka-400 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.email
                    ? 'border-coral-500 focus:ring-coral-400/30'
                    : 'border-quokka-200 focus:border-quokka-500 focus:ring-quokka-400/20'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1 flex items-center gap-1">
                <span>•</span> {errors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={onNavigateForgotPassword}
                className="text-xs font-semibold text-coral-600 hover:text-coral-700 transition-colors focus:outline-none"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-quokka-400">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-11 pr-11 py-3 rounded-2xl bg-warmbg border text-quokka-900 placeholder-quokka-400 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.password
                    ? 'border-coral-500 focus:ring-coral-400/30'
                    : 'border-quokka-200 focus:border-quokka-500 focus:ring-quokka-400/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-quokka-400 hover:text-quokka-600 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1 flex items-center gap-1">
                <span>•</span> {errors.password}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-coral-100 border border-coral-400 hover:bg-coral-200 text-quokka-950 font-display font-semibold text-base flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-quokka-800/30 border-t-quokka-800 rounded-full animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>Log In</span>
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle */}
        <div className="mt-6 pt-5 border-t border-quokka-200/70 text-center text-xs text-quokka-600 font-medium">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onNavigateSignup}
            className="font-bold text-coral-600 hover:text-coral-700 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Sign up for free
          </button>
        </div>
      </div>
    </div>
  );
}
