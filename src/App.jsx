import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import UploadTab from './components/UploadTab';
import PreviewEditor from './components/PreviewEditor';
import QuizSettings from './components/QuizSettings';
import QuizRunner from './components/QuizRunner';
import QuizResults from './components/QuizResults';
import ApiKeyModal from './components/ApiKeyModal';
import Toast from './components/Toast';

// Application Steps
const STEP_UPLOAD = 'upload';
const STEP_PREVIEW = 'preview';
const STEP_SETTINGS = 'settings';
const STEP_QUIZ = 'quiz';
const STEP_RESULTS = 'results';

export default function App() {
  const [step, setStep] = useState(STEP_UPLOAD);
  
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

  // Load API Key on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('quokka_anthropic_key');
    if (savedKey) setApiKey(savedKey);
  }, []);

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
        body: JSON.stringify({
          text: textData.text,
          numQuestions: settings.numQuestions,
          questionType: settings.questionType,
          difficulty: settings.difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate quiz. Please check your text or try again.');
      }

      setGeneratedQuiz(data.quiz);
      setUserAnswers({});
      setStep(STEP_QUIZ);
    } catch (err) {
      console.error(err);
      setToastMessage(err.message || 'Error generating quiz. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitQuizAnswers = (answers) => {
    setUserAnswers(answers);
    setStep(STEP_RESULTS);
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
    setStep(STEP_UPLOAD);
  };

  return (
    <div className="min-h-screen flex flex-col bg-warmbg text-quokka-950 font-sans">
      {/* Top Header */}
      <Header onReset={handleResetAll} />

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:px-8">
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
            quiz={generatedQuiz}
            onSubmitAnswers={handleSubmitQuizAnswers}
            onCancel={() => setStep(STEP_SETTINGS)}
          />
        )}

        {step === STEP_RESULTS && generatedQuiz && (
          <QuizResults
            quiz={generatedQuiz}
            userAnswers={userAnswers}
            onRetakeSameQuiz={handleRetakeSameQuiz}
            onGenerateNewQuiz={handleGenerateNewQuiz}
            onUploadNewMaterial={handleResetAll}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-quokka-200/70 text-center text-xs text-quokka-600 font-medium">
        <p>🦘 Quokka — AI Study Quiz Generator (MVP) • Powered by Claude & Antigravity</p>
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
