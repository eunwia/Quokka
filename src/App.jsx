import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import HomePage from './components/HomePage';
import UploadTab from './components/UploadTab';
import PreviewEditor from './components/PreviewEditor';
import QuizSettings from './components/QuizSettings';
import QuizRunner from './components/QuizRunner';
import QuizResults from './components/QuizResults';
import Dashboard from './components/Dashboard';

// Auth Components
import LoginForm from './components/auth/LoginForm';
import SignupForm from './components/auth/SignupForm';
import ForgotPasswordForm from './components/auth/ForgotPasswordForm';
import ResetPasswordForm from './components/auth/ResetPasswordForm';

// Marketplace Components (Module 3)
import MarketplaceHome from './components/marketplace/MarketplaceHome';
import MyListingsPage from './components/marketplace/MyListingsPage';
import MyPurchasesPage from './components/marketplace/MyPurchasesPage';

import ApiKeyModal from './components/ApiKeyModal';
import Toast from './components/Toast';

import quokkaLogo from './assets/quokka_logo.png';

// Application Navigation Steps
const STEP_HOME = 'home';
const STEP_LOGIN = 'login';
const STEP_SIGNUP = 'signup';
const STEP_FORGOT_PASSWORD = 'forgot-password';
const STEP_RESET_PASSWORD = 'reset-password';
const STEP_DASHBOARD = 'dashboard';
const STEP_UPLOAD = 'upload';
const STEP_PREVIEW = 'preview';
const STEP_SETTINGS = 'settings';
const STEP_QUIZ = 'quiz';
const STEP_RESULTS = 'results';
const STEP_MARKETPLACE = 'marketplace';
const STEP_MY_LISTINGS = 'my-listings';
const STEP_MY_PURCHASES = 'my-purchases';

export default function App() {
  const { user, isAuthenticated, isLoading } = useAuth();

  const [step, setStep] = useState(STEP_HOME);
  const [resetToken, setResetToken] = useState('');

  // Custom API key state
  const [apiKey, setApiKey] = useState('');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Session Data State
  const [textData, setTextData] = useState({ text: '', source: '' });
  const [quizSettings, setQuizSettings] = useState({ numQuestions: 10, questionType: 'mixed', difficulty: 'medium' });
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});

  // Loading & Error States
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Load API Key and check URL search parameters on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('quokka_anthropic_key');
    if (savedKey) setApiKey(savedKey);

    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token');
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setStep(STEP_RESET_PASSWORD);
    }
  }, []);

  // Sync authentication state with navigation
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      // If unauthenticated and trying to access protected routes, redirect to Home page
      if (
        step !== STEP_HOME &&
        step !== STEP_LOGIN &&
        step !== STEP_SIGNUP &&
        step !== STEP_FORGOT_PASSWORD &&
        step !== STEP_RESET_PASSWORD
      ) {
        setStep(STEP_HOME);
      }
    } else {
      // If authenticated and on home/login/signup screens, redirect to dashboard
      if (step === STEP_HOME || step === STEP_LOGIN || step === STEP_SIGNUP) {
        setStep(STEP_DASHBOARD);
      }
    }
  }, [isAuthenticated, isLoading]);

  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey);
    if (newKey) {
      localStorage.setItem('quokka_anthropic_key', newKey);
    } else {
      localStorage.removeItem('quokka_anthropic_key');
    }
  };

  const handleTextConfirmedFromUpload = ({ text, source }) => {
    setTextData({ text, source });
    setStep(STEP_PREVIEW);
  };

  const handlePreviewConfirm = (confirmedText) => {
    setTextData((prev) => ({ ...prev, text: confirmedText }));
    setStep(STEP_SETTINGS);
  };

  const handleGenerateQuiz = async (settings) => {
    setQuizSettings(settings);
    setIsGenerating(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) {
        headers['x-anthropic-api-key'] = apiKey;
      }

      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          text: textData.text,
          source: textData.source || 'Uploaded Material',
          numQuestions: settings.numQuestions,
          questionType: settings.questionType,
          difficulty: settings.difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate quiz. Please check your text or try again.');
      }

      const rawQuiz = data.quiz;
      const questionsList = Array.isArray(rawQuiz)
        ? rawQuiz
        : (rawQuiz && Array.isArray(rawQuiz.questions)
            ? rawQuiz.questions
            : []);

      if (questionsList.length === 0) {
        throw new Error('No valid questions could be generated from your notes. Please try uploading clearer text.');
      }

      setGeneratedQuiz({
        id: data.quizId,
        questions: questionsList,
        title: data.title || rawQuiz?.quizTitle || `${textData.source || 'Study Material'} Quiz`,
        summary: data.summary || rawQuiz?.summary || 'Answer all questions to test your knowledge.'
      });
      setUserAnswers({});
      setStep(STEP_QUIZ);
    } catch (err) {
      console.error(err);
      setToastMessage(err.message || 'Error generating quiz. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitQuizAnswers = async (answers) => {
    setUserAnswers(answers);
    setStep(STEP_RESULTS);

    if (generatedQuiz && generatedQuiz.id && isAuthenticated) {
      try {
        const questions = generatedQuiz.questions || [];
        let correctCount = 0;
        questions.forEach((q) => {
          const userAns = (answers[q.id] || '').trim().toLowerCase();
          const correctAns = (q.correctAnswer || '').trim().toLowerCase();
          let isCorrect = false;
          if (q.type === 'identification') {
            isCorrect = userAns === correctAns || (userAns.length > 2 && correctAns.includes(userAns));
          } else {
            isCorrect = userAns === correctAns;
          }
          if (isCorrect) correctCount++;
        });

        const total = questions.length;
        const percentage = Math.round((correctCount / total) * 100);

        await fetch(`/api/user-quizzes/${generatedQuiz.id}/results`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            score: correctCount,
            totalQuestions: total,
            percentage,
            answers
          })
        });
      } catch (err) {
        console.error('Failed saving quiz results:', err);
      }
    }
  };

  const handleSelectQuizFromDashboard = async (quizId) => {
    try {
      const res = await fetch(`/api/user-quizzes/${quizId}`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success) {
        const rawQuiz = data.quiz;
        const questionsList = Array.isArray(rawQuiz?.questions)
          ? rawQuiz.questions
          : (Array.isArray(rawQuiz) ? rawQuiz : []);

        setGeneratedQuiz({
          id: rawQuiz.id,
          title: rawQuiz.title || 'Saved Practice Quiz',
          questions: questionsList
        });
        setUserAnswers(rawQuiz.latestResult?.answers || {});
        setStep(STEP_QUIZ);
      } else {
        setToastMessage(data.error || 'Failed to load quiz');
      }
    } catch (err) {
      console.error(err);
      setToastMessage('Failed to load quiz');
    }
  };

  const handleRetakeSameQuiz = () => {
    setUserAnswers({});
    setStep(STEP_QUIZ);
  };

  const handleGenerateNewQuiz = () => {
    setStep(STEP_SETTINGS);
  };

  const handleResetAll = () => {
    setTextData({ text: '', source: '' });
    setGeneratedQuiz(null);
    setUserAnswers({});
    setStep(isAuthenticated ? STEP_DASHBOARD : STEP_HOME);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warmbg text-quokka-950">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto flex items-center justify-center animate-spin">
            <img src={quokkaLogo} alt="Quokka Logo" className="w-full h-full object-contain" />
          </div>
          <p className="font-display font-semibold text-quokka-700">Loading Quokka...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-warmbg text-quokka-950 font-sans">
      {/* Persistent Top Navbar */}
      <Header
        currentStep={step}
        onReset={handleResetAll}
        onNavigateHome={() => setStep(STEP_HOME)}
        onNavigateLogin={() => setStep(STEP_LOGIN)}
        onNavigateSignup={() => setStep(STEP_SIGNUP)}
        onNavigateDashboard={() => setStep(STEP_DASHBOARD)}
        onNavigateCreateQuiz={() => setStep(STEP_UPLOAD)}
        onNavigateMarketplace={() => setStep(STEP_MARKETPLACE)}
        onNavigateMyListings={() => setStep(STEP_MY_LISTINGS)}
        onNavigateMyPurchases={() => setStep(STEP_MY_PURCHASES)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:px-8">
        {/* Landing Home Page */}
        {step === STEP_HOME && (
          <HomePage
            onNavigateSignup={() => setStep(STEP_SIGNUP)}
            onNavigateLogin={() => setStep(STEP_LOGIN)}
          />
        )}

        {/* Auth Screens */}
        {step === STEP_LOGIN && (
          <LoginForm
            onNavigateSignup={() => setStep(STEP_SIGNUP)}
            onNavigateForgotPassword={() => setStep(STEP_FORGOT_PASSWORD)}
            onSuccess={() => setStep(STEP_DASHBOARD)}
          />
        )}

        {step === STEP_SIGNUP && (
          <SignupForm
            onNavigateLogin={() => setStep(STEP_LOGIN)}
            onSuccess={() => setStep(STEP_UPLOAD)}
          />
        )}

        {step === STEP_FORGOT_PASSWORD && (
          <ForgotPasswordForm
            onNavigateLogin={() => setStep(STEP_LOGIN)}
            onNavigateResetWithToken={(token) => {
              setResetToken(token);
              setStep(STEP_RESET_PASSWORD);
            }}
          />
        )}

        {step === STEP_RESET_PASSWORD && (
          <ResetPasswordForm
            token={resetToken}
            onNavigateLogin={() => setStep(STEP_LOGIN)}
          />
        )}

        {/* Module 3: Marketplace Screens */}
        {step === STEP_MARKETPLACE && (
          <MarketplaceHome
            onNavigateAuth={() => setStep(STEP_LOGIN)}
            onError={(msg) => setToastMessage(msg)}
          />
        )}

        {step === STEP_MY_LISTINGS && (
          <MyListingsPage
            onError={(msg) => setToastMessage(msg)}
          />
        )}

        {step === STEP_MY_PURCHASES && (
          <MyPurchasesPage
            onNavigateMarketplace={() => setStep(STEP_MARKETPLACE)}
            onError={(msg) => setToastMessage(msg)}
          />
        )}

        {/* Dashboard ("My Quizzes") Screen */}
        {step === STEP_DASHBOARD && (
          <Dashboard
            onSelectQuiz={handleSelectQuizFromDashboard}
            onCreateNewQuiz={() => setStep(STEP_UPLOAD)}
            onError={(msg) => setToastMessage(msg)}
          />
        )}

        {/* Quiz Creation & Runner Flow */}
        {step === STEP_UPLOAD && (
          <UploadTab
            onTextConfirmed={handleTextConfirmedFromUpload}
            onError={(msg) => setToastMessage(msg)}
          />
        )}

        {step === STEP_PREVIEW && (
          <PreviewEditor
            textData={textData}
            onUpdateText={(newText) => setTextData((prev) => ({ ...prev, text: newText }))}
            onConfirm={handlePreviewConfirm}
            onBack={() => setStep(STEP_UPLOAD)}
          />
        )}

        {step === STEP_SETTINGS && (
          <QuizSettings
            isGenerating={isGenerating}
            onGenerate={handleGenerateQuiz}
            onBack={() => setStep(STEP_PREVIEW)}
          />
        )}

        {step === STEP_QUIZ && generatedQuiz && (
          <QuizRunner
            quiz={generatedQuiz.questions ? generatedQuiz : { questions: generatedQuiz }}
            onSubmitAnswers={handleSubmitQuizAnswers}
            onCancel={() => setStep(STEP_DASHBOARD)}
          />
        )}

        {step === STEP_RESULTS && generatedQuiz && (
          <QuizResults
            quiz={generatedQuiz.questions ? generatedQuiz : { questions: generatedQuiz }}
            userAnswers={userAnswers}
            onRetakeSameQuiz={handleRetakeSameQuiz}
            onGenerateNewQuiz={handleGenerateNewQuiz}
            onUploadNewMaterial={handleResetAll}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-quokka-200/70 text-center text-xs text-quokka-600 font-medium">
        <p className="flex items-center justify-center gap-1.5">
          <img src={quokkaLogo} alt="Quokka Logo" className="w-5 h-5 object-contain inline-block" />
          <span>Quokka</span>
        </p>
      </footer>

      {/* Modals & Toasts */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onSaveKey={handleSaveApiKey}
        currentKey={apiKey}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
