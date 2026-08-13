import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, UserPlus, Mail, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import quokkaLogo from '../../assets/quokka_logo.png';

export default function SignupForm({ onNavigateLogin, onSuccess }) {
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setServerError(err.message || 'Failed to create account');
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
            Create Your Account
          </h2>
          <p className="text-sm text-quokka-600 font-medium mt-1">
            Join Quokka to save your quizzes & study anytime.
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
          {/* Full Name Field */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-quokka-400">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                className={`w-full pl-11 pr-4 py-3 rounded-2xl bg-warmbg border text-quokka-900 placeholder-quokka-400 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.name
                    ? 'border-coral-500 focus:ring-coral-400/30'
                    : 'border-quokka-200 focus:border-quokka-500 focus:ring-quokka-400/20'
                }`}
              />
            </div>
            {errors.name && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1 flex items-center gap-1">
                <span>•</span> {errors.name}
              </p>
            )}
          </div>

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
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Password <span className="text-quokka-500 font-normal lowercase">(min 8 characters)</span>
            </label>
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

          {/* Confirm Password Field */}
          <div>
            <label className="block text-xs font-semibold text-quokka-800 uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-quokka-400">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-11 pr-4 py-3 rounded-2xl bg-warmbg border text-quokka-900 placeholder-quokka-400 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.confirmPassword
                    ? 'border-coral-500 focus:ring-coral-400/30'
                    : 'border-quokka-200 focus:border-quokka-500 focus:ring-quokka-400/20'
                }`}
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-coral-600 font-medium mt-1 ml-1 flex items-center gap-1">
                <span>•</span> {errors.confirmPassword}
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
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Sign Up Free</span>
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle */}
        <div className="mt-6 pt-5 border-t border-quokka-200/70 text-center text-xs text-quokka-600 font-medium">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onNavigateLogin}
            className="font-bold text-coral-600 hover:text-coral-700 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Log in here
          </button>
        </div>
      </div>
    </div>
  );
}
