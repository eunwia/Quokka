import React, { useState } from 'react';
import { Sparkles, HelpCircle, Flame, Layers, Loader2, ArrowLeft } from 'lucide-react';
import Mascot from './Mascot';
import quokkaLogo from '../assets/quokka_logo.png';

export default function QuizSettings({ onGenerate, onBack, isGenerating }) {
  const [numQuestions, setNumQuestions] = useState(10);
  const [questionType, setQuestionType] = useState('mixed'); // 'mcq' | 'true_false' | 'identification' | 'mixed'
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate({
      numQuestions,
      questionType,
      difficulty
    });
  };

  return (
    <div className="space-y-6">
      <Mascot
        mood={isGenerating ? 'thinking' : 'excited'}
        message={
          isGenerating
            ? "Quokka is analyzing your material and crafting the perfect quiz questions... Hang tight! 🧠✨"
            : "Awesome! Customizing your quiz options below. How many questions do you want today?"
        }
      />

      <div className="quokka-card p-6 sm:p-8">
        <h2 className="font-display font-bold text-xl sm:text-2xl text-quokka-950 mb-2">
          Quiz Configuration ⚙️
        </h2>
        <p className="text-xs sm:text-sm text-quokka-700 mb-8">
          Personalize your quiz experience so it fits your study schedule before exam day.
        </p>

        {isGenerating ? (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 bg-quokka-100 rounded-full flex items-center justify-center border-4 border-quokka-300">
                <Loader2 className="w-10 h-10 text-quokka-600 animate-spin" />
              </div>
              <img src={quokkaLogo} alt="Quokka Logo" className="w-8 h-8 absolute -top-2 -right-2 object-contain animate-bounce" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-quokka-900">
                Building Your Custom Quiz...
              </h3>
              <p className="text-xs text-quokka-600 max-w-sm mx-auto mt-1">
                Reading key facts, creating distractors, and writing helpful explanations for each answer!
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Question Count Selector */}
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-quokka-900 mb-3">
                <Layers className="w-4 h-4 text-quokka-600" />
                Number of Questions:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setNumQuestions(count)}
                    className={`py-3 px-4 rounded-2xl font-bold text-sm transition-all border-2 ${
                      numQuestions === count
                        ? 'border-quokka-400 bg-quokka-200 text-quokka-950 font-semibold shadow-sm scale-[1.02]'
                        : 'border-quokka-200 bg-warmbg text-quokka-900 hover:border-quokka-300'
                    }`}
                  >
                    {count} Questions
                    <span className="block text-[10px] font-normal opacity-80 mt-0.5">
                      {count === 5 ? '~3 mins' : count === 10 ? '~6 mins' : count === 15 ? '~10 mins' : '~15 mins'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Question Type Selector */}
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-quokka-900 mb-3">
                <HelpCircle className="w-4 h-4 text-quokka-600" />
                Question Format:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'mixed', label: '🔀 Mixed Types (Recommended)', desc: 'Combine MCQ, True/False, and Identification' },
                  { id: 'mcq', label: '🔘 Multiple Choice (MCQ)', desc: '4 options with 1 correct answer' },
                  { id: 'true_false', label: '✔️ True or False', desc: 'Fast concept check statements' },
                  { id: 'identification', label: '✏️ Identification / Short Answer', desc: 'Type in key terms and definitions' },
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setQuestionType(type.id)}
                    className={`p-4 rounded-2xl text-left transition-all border-2 ${
                      questionType === type.id
                        ? 'border-quokka-600 bg-quokka-50 text-quokka-950 shadow-sm'
                        : 'border-quokka-200 bg-white text-quokka-800 hover:border-quokka-300'
                    }`}
                  >
                    <div className="font-bold text-sm text-quokka-900 mb-0.5">{type.label}</div>
                    <div className="text-xs text-quokka-600">{type.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-quokka-900 mb-3">
                <Flame className="w-4 h-4 text-coral-500" />
                Difficulty Level:
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'easy', label: '😊 Easy', desc: 'Direct recall' },
                  { id: 'medium', label: '🧠 Medium', desc: 'Standard exam' },
                  { id: 'hard', label: '⚡ Hard', desc: 'Deep comprehension' },
                ].map((diff) => (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`py-3 px-3 rounded-2xl text-center transition-all border-2 ${
                      difficulty === diff.id
                        ? 'border-coral-500 bg-coral-50 text-coral-900 font-bold shadow-sm'
                        : 'border-quokka-200 bg-white text-quokka-800 hover:border-quokka-300'
                    }`}
                  >
                    <div className="text-sm font-bold">{diff.label}</div>
                    <div className="text-[11px] opacity-75">{diff.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation & Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-quokka-200">
              <button
                type="button"
                onClick={onBack}
                className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Preview
              </button>

              <button
                type="submit"
                className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 text-base px-8 py-3.5"
              >
                <Sparkles className="w-5 h-5 text-quokka-200" />
                Generate Quiz Now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
