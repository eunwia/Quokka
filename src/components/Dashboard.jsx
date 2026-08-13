import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, Plus, Play, Trash2, Trophy, Clock, FileText, 
  HelpCircle, Sparkles, AlertCircle, RefreshCw 
} from 'lucide-react';
import quokkaLogo from '../assets/quokka_logo.png';

export default function Dashboard({ onSelectQuiz, onCreateNewQuiz, onError }) {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchUserQuizzes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/user-quizzes', { credentials: 'include' });
      const data = await res.json();

      if (res.ok && data.success) {
        setQuizzes(data.quizzes || []);
      } else {
        if (onError) onError(data.error || 'Failed to load your quizzes');
      }
    } catch (err) {
      console.error('Fetch quizzes error:', err);
      if (onError) onError('Failed to load your saved quizzes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserQuizzes();
  }, []);

  const handleDeleteQuiz = async (quizId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;

    setDeletingId(quizId);
    try {
      const res = await fetch(`/api/user-quizzes/${quizId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      } else {
        if (onError) onError(data.error || 'Failed to delete quiz');
      }
    } catch (err) {
      console.error(err);
      if (onError) onError('Error deleting quiz');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDifficultyBadge = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return <span className="bg-sage-100 text-sage-600 px-2.5 py-0.5 rounded-full text-xs font-semibold">Easy</span>;
      case 'hard':
        return <span className="bg-coral-100 text-coral-600 px-2.5 py-0.5 rounded-full text-xs font-semibold">Hard</span>;
      default:
        return <span className="bg-quokka-200 text-quokka-800 px-2.5 py-0.5 rounded-full text-xs font-semibold">Medium</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-cardbg rounded-3xl p-6 sm:p-8 shadow-soft border border-quokka-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <img src={quokkaLogo} alt="Quokka Logo" className="w-9 h-9 object-contain" />
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-quokka-950 tracking-tight">
              My Quizzes
            </h2>
          </div>
          <p className="text-sm text-quokka-600 font-medium mt-1">
            Welcome back, <span className="font-bold text-quokka-900">{user?.name}</span>! Here are your saved study quizzes.
          </p>
        </div>

        <button
          onClick={onCreateNewQuiz}
          className="py-3 px-5 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5 text-coral-600" />
          <span>Create New Quiz</span>
        </button>
      </div>

      {/* Loading state */}
      {isLoading ? (
        <div className="bg-cardbg rounded-3xl p-12 text-center border border-quokka-200/80 shadow-soft space-y-3">
          <RefreshCw className="w-8 h-8 text-quokka-500 animate-spin mx-auto" />
          <p className="text-sm text-quokka-600 font-medium">Loading your quizzes...</p>
        </div>
      ) : quizzes.length === 0 ? (
        /* Empty State */
        <div className="bg-cardbg rounded-3xl p-8 sm:p-12 text-center border border-quokka-200/80 shadow-soft max-w-lg mx-auto space-y-4">
          <div className="w-20 h-20 bg-quokka-100 border-2 border-quokka-300 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-sm animate-bounce-gentle">
            📚
          </div>
          <h3 className="font-display font-semibold text-xl text-quokka-950">
            No Quizzes Saved Yet!
          </h3>
          <p className="text-sm text-quokka-600 font-medium leading-relaxed">
            Upload your lecture notes, PDFs, or images and Quokka will generate interactive study quizzes for you!
          </p>
          <button
            onClick={onCreateNewQuiz}
            className="mt-2 inline-flex items-center gap-2 py-3 px-6 rounded-2xl bg-coral-100 hover:bg-coral-200 border border-coral-400 text-quokka-950 font-display font-semibold text-sm transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-coral-600" />
            <span>Generate First Quiz</span>
          </button>
        </div>
      ) : (
        /* Quiz Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              onClick={() => onSelectQuiz(quiz.id)}
              className="bg-cardbg rounded-3xl p-5 sm:p-6 border border-quokka-200/80 shadow-soft hover:shadow-soft-hover hover:border-quokka-400 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                {/* Top Badges Row */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-quokka-700 bg-quokka-100 px-3 py-1 rounded-full">
                    <FileText className="w-3.5 h-3.5 text-quokka-500" />
                    {quiz.source || 'Study Material'}
                  </span>
                  {getDifficultyBadge(quiz.difficulty)}
                </div>

                {/* Title */}
                <h3 className="font-display font-semibold text-lg text-quokka-950 group-hover:text-coral-600 transition-colors line-clamp-2 mb-2">
                  {quiz.title}
                </h3>

                {/* Sub details */}
                <div className="flex items-center gap-4 text-xs text-quokka-600 font-medium mb-4">
                  <span className="flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-quokka-400" />
                    {quiz.numQuestions} Questions
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-quokka-400" />
                    {formatDate(quiz.createdAt)}
                  </span>
                </div>
              </div>

              {/* Footer Score & Action Row */}
              <div className="pt-4 border-t border-quokka-100 flex items-center justify-between">
                {/* Score */}
                {quiz.score !== null && quiz.score !== undefined ? (
                  <div className="flex items-center gap-1.5 bg-sage-50 text-sage-600 px-3 py-1.5 rounded-2xl border border-sage-400 text-xs font-semibold">
                    <Trophy className="w-4 h-4 text-sage-500" />
                    <span>Score: {quiz.score}/{quiz.totalQuestions} ({quiz.percentage}%)</span>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-quokka-500 bg-warmbg px-3 py-1.5 rounded-2xl border border-quokka-200">
                    Not attempted yet
                  </span>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDeleteQuiz(quiz.id, e)}
                    disabled={deletingId === quiz.id}
                    className="p-2 rounded-xl text-quokka-400 hover:text-coral-600 hover:bg-coral-50 transition-colors cursor-pointer"
                    title="Delete quiz"
                  >
                    {deletingId === quiz.id ? (
                      <div className="w-4 h-4 border-2 border-coral-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4.5 h-4.5" />
                    )}
                  </button>

                  <button
                    onClick={() => onSelectQuiz(quiz.id)}
                    className="py-2 px-4 rounded-xl bg-quokka-100 hover:bg-quokka-200 text-quokka-950 font-display font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm border border-quokka-300"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{quiz.score !== null && quiz.score !== undefined ? 'Retake' : 'Start'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
