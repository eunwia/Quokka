import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, ArrowLeft, Send, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import quokkaLogo from '../../assets/quokka_logo.png';

export default function ForgotPasswordForm({ onNavigateLogin, onNavigateResetWithToken }) {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email address is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setServerError('');
    setIsSubmitting(true);

    try {
      const data = await forgotPassword({ email });
      setSuccessInfo(data);
    } catch (err) {
      setServerError(err.message || 'Failed to process request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full">
      <div className="bg-cardbg rounded-3xl p-6 sm:p-8 shadow-soft border border-quokka-200/80">
        {/* Back Button */}
        <button
          type="button"
          onClick={onNavigateLogin}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-quokka-600 hover:text-quokka-900 mb-4 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Log In</span>
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-32 sm:w-40 mx-auto flex items-center justify-center mb-3">
            <img src={quokkaLogo} alt="Quokka Logo" className="w-full h-auto object-contain drop-shadow-sm" />
          </div>
          <h2 className="font-display font-bold text-2xl text-quokka-950 tracking-tight">
            Reset Password
          </h2>
          <p className="text-sm text-quokka-600 font-medium mt-1">
            Enter your account email and we'll generate a reset link for you.
          </p>
        </div>

        {/* Server Error */}
        {serverError && (
          <div className="mb-5 p-4 rounded-2xl bg-coral-50 border border-coral-400 text-coral-600 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-coral-500 shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">{serverError}</p>
          </div>
        )}

        {/* Success Info State */}
        {successInfo ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-sage-50 border border-sage-400 text-sage-600 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-sage-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sage-600">Reset Link Generated!</p>
                <p className="mt-1 text-xs text-sage-600">
                  {successInfo.message}
                </p>
              </div>
            </div>

            {/* Stub Comment Notification for developers */}
            <div className="p-4 rounded-2xl bg-warmbg border border-quokka-200/80 text-xs text-quokka-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-[10px] text-quokka-500">
                  Email Service Stub
                </span>
                <span className="text-[10px] bg-quokka-200 px-2 py-0.5 rounded-full font-mono text-quokka-800">
                  // TODO: connect real email service
                </span>
              </div>
              <p>
                In production, an email with a secure token link is sent. For local testing:
              </p>
              {successInfo.debugResetToken && (
                <button
                  type="button"
                  onClick={() => onNavigateResetWithToken(successInfo.debugResetToken)}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-quokka-200 hover:bg-quokka-300 text-quokka-950 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-quokka-400"
                >
                  <span>Click here to test reset link with token</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onNavigateLogin}
              className="w-full mt-2 py-3 px-6 rounded-2xl bg-quokka-100 hover:bg-quokka-200 text-quokka-900 font-display font-semibold text-sm transition-all cursor-pointer"
            >
              Return to Log In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                    if (serverError) setServerError('');
                  }}
                  placeholder="student@quokka.edu"
                  className={`w-full pl-11 pr-4 py-3 rounded-2xl bg-warmbg border text-quokka-900 placeholder-quokka-400 text-sm focus:outline-none focus:ring-2 transition-all ${
                    error
                      ? 'border-coral-500 focus:ring-coral-400/30'
                      : 'border-quokka-200 focus:border-quokka-500 focus:ring-quokka-400/20'
                  }`}
                />
              </div>
              {error && (
                <p className="text-xs text-coral-600 font-medium mt-1 ml-1 flex items-center gap-1">
                  <span>•</span> {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-coral-100 border border-coral-400 hover:bg-coral-200 text-quokka-950 font-display font-semibold text-base flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-quokka-800/30 border-t-quokka-800 rounded-full animate-spin" />
                  <span>Generating Link...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Reset Link</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
