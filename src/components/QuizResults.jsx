import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, XCircle, RotateCcw, RefreshCw, PlusCircle, BookOpen, AlertCircle } from 'lucide-react';
import Mascot from './Mascot';

export default function QuizResults({ quiz, userAnswers, onRetakeSameQuiz, onGenerateNewQuiz, onUploadNewMaterial }) {
  const questions = Array.isArray(quiz)
    ? quiz
    : (Array.isArray(quiz?.questions)
        ? quiz.questions
        : (Array.isArray(quiz?.quiz)
            ? quiz.quiz
            : []));

  // Calculate scores
  let correctCount = 0;
  const gradedQuestions = questions.map((q) => {
    const userAns = (userAnswers[q.id] || '').trim().toLowerCase();
    const correctAns = (q.correctAnswer || '').trim().toLowerCase();

    // Fuzzy matching for short answer / identification or exact for MCQ/TF
    let isCorrect = false;
    if (q.type === 'identification') {
      isCorrect = userAns === correctAns || (userAns.length > 2 && correctAns.includes(userAns));
    } else {
      isCorrect = userAns === correctAns;
    }

    if (isCorrect) correctCount++;

    return {
      ...q,
      userAnswer: userAnswers[q.id] || '(No Answer)',
      isCorrect,
    };
  });

  const total = questions.length;
  const percentage = Math.round((correctCount / total) * 100);

  // Trigger confetti if high score
  useEffect(() => {
    if (percentage >= 70) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF8A75', '#C89355', '#4E8A5E', '#FFD166'],
      });
    }
  }, [percentage]);

  const getEvaluation = () => {
    if (percentage >= 90) {
      return {
        mood: 'excited',
        title: 'Outstanding Performance! 🌟',
        message: 'You have a solid mastery of this study material! Exam ready! 🚀',
        color: 'text-sage-600 bg-sage-50 border-sage-400',
      };
    } else if (percentage >= 70) {
      return {
        mood: 'cheering',
        title: 'Great Job! 👏',
        message: 'You passed with flying colors! Review the tricky questions below to hit 100%.',
        color: 'text-quokka-800 bg-quokka-100 border-quokka-400',
      };
    } else {
      return {
        mood: 'thinking',
        title: 'Good Practice Attempt! 💪',
        message: 'Studying is a journey! Review the explanations below and try retaking the quiz.',
        color: 'text-amber-800 bg-amber-50 border-amber-300',
      };
    }
  };

  const evalData = getEvaluation();

  return (
    <div className="space-y-6">
      {/* Top Banner Mascot */}
      <Mascot mood={evalData.mood} message={evalData.message} />

      {/* Score Summary Card */}
      <div className="quokka-card p-6 sm:p-8 text-center space-y-4 relative overflow-hidden">
        <div className="inline-flex items-center justify-center p-3 bg-quokka-100 text-quokka-800 rounded-full mb-2">
          <Award className="w-8 h-8 text-coral-500" />
        </div>

        <h2 className="font-display font-bold text-2xl sm:text-3xl text-quokka-950">
          Quiz Results & Score Breakdown
        </h2>

        <div className="flex items-center justify-center gap-2 my-2">
          <span className="font-display font-extrabold text-5xl sm:text-6xl text-quokka-900 tracking-tight">
            {correctCount}
          </span>
          <span className="text-2xl text-quokka-400 font-bold">/ {total}</span>
          <span className="ml-3 px-3.5 py-1.5 rounded-full text-base font-bold bg-coral-100 text-coral-600">
            {percentage}%
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-quokka-200">
          <button
            onClick={onRetakeSameQuiz}
            className="btn-secondary flex items-center gap-2 text-xs sm:text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Retake Same Quiz
          </button>

          <button
            onClick={onGenerateNewQuiz}
            className="btn-primary flex items-center gap-2 text-xs sm:text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Generate New Quiz (Same Notes)
          </button>

          <button
            onClick={onUploadNewMaterial}
            className="btn-coral flex items-center gap-2 text-xs sm:text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Upload New Material
          </button>
        </div>
      </div>

      {/* Detailed Per-Question Answer Breakdown */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-xl text-quokka-950 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-quokka-600" />
          Question Breakdown & Explanations:
        </h3>

        {gradedQuestions.map((q, idx) => (
          <div
            key={q.id || idx}
            className={`quokka-card p-6 border-l-8 transition-all ${
              q.isCorrect ? 'border-l-sage-500' : 'border-l-coral-500'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className="text-xs font-bold text-quokka-600 uppercase tracking-wider">
                Question {idx + 1}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${
                  q.isCorrect
                    ? 'bg-sage-100 text-sage-600 border border-sage-400'
                    : 'bg-coral-100 text-coral-600 border border-coral-400'
                }`}
              >
                {q.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Correct (+1)
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" /> Needs Review
                  </>
                )}
              </span>
            </div>

            <h4 className="font-display font-semibold text-quokka-950 text-base mb-4">
              {q.question}
            </h4>

            {/* User Answer vs Correct Answer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-xs sm:text-sm">
              <div
                className={`p-3.5 rounded-xl border ${
                  q.isCorrect
                    ? 'bg-sage-50/60 border-sage-200 text-sage-900'
                    : 'bg-coral-50/60 border-coral-200 text-coral-900'
                }`}
              >
                <span className="block font-bold text-[11px] uppercase tracking-wider mb-1 opacity-75">
                  Your Answer:
                </span>
                <span className="font-semibold">{q.userAnswer}</span>
              </div>

              <div className="p-3.5 rounded-xl border bg-quokka-50 border-quokka-200 text-quokka-950">
                <span className="block font-bold text-[11px] uppercase tracking-wider mb-1 opacity-75">
                  Correct Answer:
                </span>
                <span className="font-bold text-quokka-900">{q.correctAnswer}</span>
              </div>
            </div>

            {/* Friendly AI Explanation */}
            {q.explanation && (
              <div className="p-4 bg-warmbg/60 rounded-xl border border-quokka-200 text-xs sm:text-sm text-quokka-900 space-y-1">
                <span className="font-bold text-quokka-800 flex items-center gap-1">
                  💡 Quokka Explanation:
                </span>
                <p className="leading-relaxed text-quokka-800">{q.explanation}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
