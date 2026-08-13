import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle, HelpCircle, ListFilter, PlayCircle } from 'lucide-react';
import Mascot from './Mascot';

export default function QuizRunner({ quiz, onSubmitAnswers, onCancel }) {
  const questions = Array.isArray(quiz)
    ? quiz
    : (Array.isArray(quiz?.questions)
        ? quiz.questions
        : (Array.isArray(quiz?.quiz)
            ? quiz.quiz
            : (Array.isArray(quiz?.questions?.questions)
                ? quiz.questions.questions
                : [])));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [questionId]: answerString }
  const [viewMode, setViewMode] = useState('card'); // 'card' | 'list'

  const currentQ = questions[currentIndex];

  const handleSelectOption = (questionId, option) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleTextAnswerChange = (questionId, value) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] && userAnswers[k].trim() !== ''
  ).length;

  const isComplete = answeredCount === questions.length;

  const handleSubmit = () => {
    onSubmitAnswers(userAnswers);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & View Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-quokka-950">
            {quiz.quizTitle || 'Practice Quiz'} 📝
          </h2>
          <p className="text-xs sm:text-sm text-quokka-700">
            {quiz.summary || 'Answer all questions to test your knowledge.'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-quokka-100 p-1 rounded-xl border border-quokka-200">
          <button
            onClick={() => setViewMode('card')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'card'
                ? 'bg-white text-quokka-950 shadow-sm'
                : 'text-quokka-700 hover:text-quokka-950'
            }`}
          >
            <PlayCircle className="w-3.5 h-3.5" />
            Step View
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'list'
                ? 'bg-white text-quokka-950 shadow-sm'
                : 'text-quokka-700 hover:text-quokka-950'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            All Questions List
          </button>
        </div>
      </div>

      {/* Mascot encouragement */}
      <Mascot
        mood="studying"
        message={
          isComplete
            ? "You've answered every question! Ready to submit and view your score? 🎯"
            : `Question ${currentIndex + 1} of ${questions.length}. Take your time—you've got this!`
        }
      />

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-quokka-200 shadow-sm">
        <div className="flex items-center justify-between text-xs font-bold text-quokka-800 mb-2">
          <span>Overall Quiz Progress</span>
          <span>{answeredCount} of {questions.length} Answered</span>
        </div>
        <div className="w-full bg-quokka-100 h-3 rounded-full overflow-hidden p-0.5 border border-quokka-200">
          <div
            className="bg-gradient-to-r from-quokka-400 to-coral-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card Mode (One question at a time) */}
      {viewMode === 'card' && currentQ && (
        <div className="quokka-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="bg-quokka-200 text-quokka-900 text-xs font-bold px-3 py-1 rounded-full">
              Question {currentIndex + 1} / {questions.length}
            </span>
            <span className="text-xs font-semibold text-quokka-600 uppercase tracking-wider">
              Format: {currentQ.type === 'mcq' ? 'Multiple Choice' : currentQ.type === 'true_false' ? 'True / False' : 'Identification'}
            </span>
          </div>

          <h3 className="font-display font-semibold text-lg sm:text-xl text-quokka-950 leading-snug">
            {currentQ.question}
          </h3>

          {/* Options / Text Input */}
          {currentQ.type === 'identification' ? (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-quokka-700">Your Answer:</label>
              <input
                type="text"
                value={userAnswers[currentQ.id] || ''}
                onChange={(e) => handleTextAnswerChange(currentQ.id, e.target.value)}
                placeholder="Type your answer here..."
                className="w-full p-4 rounded-2xl border-2 border-quokka-200 focus:border-quokka-500 focus:ring-4 focus:ring-quokka-200 text-sm font-semibold text-quokka-950 bg-warmbg/30 outline-none transition-all"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(currentQ.options || ['True', 'False']).map((opt, idx) => {
                const isSelected = userAnswers[currentQ.id] === opt;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, opt)}
                    className={`p-4 rounded-2xl text-left font-semibold text-sm transition-all border-2 flex items-center justify-between ${
                      isSelected
                        ? 'border-quokka-600 bg-quokka-100 text-quokka-950 shadow-sm scale-[1.01]'
                        : 'border-quokka-200 bg-white text-quokka-800 hover:border-quokka-300'
                    }`}
                  >
                    <span>{opt}</span>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        isSelected
                          ? 'border-quokka-600 bg-quokka-200 text-quokka-950'
                          : 'border-quokka-300'
                      }`}
                    >
                      {isSelected && <span className="text-[10px] font-semibold">✓</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Card Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-quokka-200">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className={`btn-secondary flex items-center gap-1.5 text-xs sm:text-sm ${
                currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Question
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="btn-primary w-full sm:w-auto flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  Next Question
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="btn-coral w-full sm:w-auto flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* List Mode (All questions in a scrollable view) */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div key={q.id || idx} className="quokka-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="bg-quokka-200 text-quokka-900 text-xs font-bold px-3 py-1 rounded-full">
                  Question {idx + 1}
                </span>
                <span className="text-xs text-quokka-600 capitalize">
                  {q.type.replace('_', ' ')}
                </span>
              </div>

              <h4 className="font-display font-semibold text-quokka-950 text-base">
                {q.question}
              </h4>

              {q.type === 'identification' ? (
                <input
                  type="text"
                  value={userAnswers[q.id] || ''}
                  onChange={(e) => handleTextAnswerChange(q.id, e.target.value)}
                  placeholder="Type your answer..."
                  className="w-full p-3 rounded-xl border-2 border-quokka-200 focus:border-quokka-500 text-sm bg-warmbg/30 outline-none"
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(q.options || ['True', 'False']).map((opt, oIdx) => {
                    const isSelected = userAnswers[q.id] === opt;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, opt)}
                        className={`p-3 rounded-xl text-left text-xs font-semibold border-2 transition-all flex items-center justify-between ${
                          isSelected
                            ? 'border-quokka-600 bg-quokka-100 text-quokka-950'
                            : 'border-quokka-200 bg-white text-quokka-800 hover:border-quokka-300'
                        }`}
                      >
                        <span>{opt}</span>
                        {isSelected && <span className="text-quokka-700 font-bold">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleSubmit}
              className="btn-coral text-base px-8 py-3.5 flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              Submit All Answers
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
