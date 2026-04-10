"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  ChevronRight,
  Trophy,
  RefreshCw,
  Loader2,
  ClipboardList,
} from "lucide-react";
import type { QuizQuestion, QuizResult, QuizSession, WeakTopic } from "@/types";

interface QuizPanelProps {
  weakTopics: WeakTopic[];
  activeQuiz: QuizSession | null;
  onSetActiveQuiz: (quiz: QuizSession | null) => void;
  onCompleteQuiz: (quiz: QuizSession) => void;
  onRecordWeakTopic: (topic: string) => void;
}

export default function QuizPanel({
  weakTopics,
  activeQuiz,
  onSetActiveQuiz,
  onCompleteQuiz,
  onRecordWeakTopic,
}: QuizPanelProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateQuiz = async () => {
    setError(null);
    const topics =
      weakTopics.length > 0
        ? weakTopics.map((t) => t.topic)
        : ["General Knowledge", "Mathematics", "Science"];

    setIsGenerating(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topics, count: 5 }),
      });

      if (!res.ok) throw new Error("Failed to generate quiz");

      const data = (await res.json()) as { questions: QuizQuestion[] };

      const newQuiz: QuizSession = {
        id: `quiz-${Date.now()}`,
        questions: data.questions,
        results: [],
        startedAt: Date.now(),
      };

      onSetActiveQuiz(newQuiz);
      setCurrentIndex(0);
      setSelectedOption(null);
      setShowExplanation(false);
    } catch (err) {
      console.error(err);
      setError("Failed to generate quiz. Please check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null || !activeQuiz) return;
    setSelectedOption(index);
    setShowExplanation(true);

    const question = activeQuiz.questions[currentIndex];
    const isCorrect = index === question.correctIndex;

    if (!isCorrect) {
      onRecordWeakTopic(question.topic);
    }

    const result: QuizResult = {
      questionId: question.id,
      selectedIndex: index,
      correct: isCorrect,
      topic: question.topic,
    };

    const updatedQuiz = {
      ...activeQuiz,
      results: [...activeQuiz.results, result],
    };
    onSetActiveQuiz(updatedQuiz);
  };

  const handleNext = () => {
    if (!activeQuiz) return;

    if (currentIndex + 1 >= activeQuiz.questions.length) {
      // Quiz complete
      onCompleteQuiz(activeQuiz);
      setCurrentIndex(0);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-4">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
        <p className="text-sm text-surface-200">Generating your quiz…</p>
        <p className="text-xs text-surface-200/60">
          {weakTopics.length > 0
            ? `Focusing on: ${weakTopics
                .slice(0, 3)
                .map((t) => t.topic)
                .join(", ")}`
            : "Using general topics"}
        </p>
      </div>
    );
  }

  if (!activeQuiz) {
    return (
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-surface-800">
          <ClipboardList className="w-5 h-5 text-brand-400" />
          <span className="font-semibold text-surface-50">Quiz</span>
        </div>

        <div className="flex flex-col items-center justify-center flex-1 gap-6 px-4 text-center">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-brand-700/30 flex items-center justify-center mb-4 mx-auto">
              <ClipboardList className="w-7 h-7 text-brand-400" />
            </div>
            <h2 className="text-lg font-semibold text-surface-50 mb-1">
              Test Your Knowledge
            </h2>
            <p className="text-sm text-surface-200 max-w-xs">
              {weakTopics.length > 0
                ? "Quiz will focus on your weak topics to help you improve."
                : "Ask the tutor some questions first, then take a quiz on those topics."}
            </p>
          </div>

          {weakTopics.length > 0 && (
            <div className="w-full max-w-xs">
              <p className="text-xs text-surface-200/70 mb-2 uppercase tracking-wide">
                Will cover
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {weakTopics.slice(0, 5).map((t) => (
                  <span
                    key={t.topic}
                    className="text-xs px-2 py-1 bg-surface-850 border border-surface-800 rounded-full text-surface-200"
                  >
                    {t.topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={generateQuiz}
            className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Quiz
          </button>
        </div>
      </div>
    );
  }

  const question = activeQuiz.questions[currentIndex];
  const progress = ((currentIndex) / activeQuiz.questions.length) * 100;
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === question.correctIndex;

  return (
    <div className="flex flex-col h-full">
      {/* Header with progress */}
      <div className="px-4 py-3 border-b border-surface-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-brand-400" />
            <span className="font-semibold text-surface-50">Quiz</span>
          </div>
          <span className="text-xs text-surface-200">
            {currentIndex + 1} / {activeQuiz.questions.length}
          </span>
        </div>
        <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-600 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-2">
          <span className="text-xs text-brand-400 font-medium uppercase tracking-wide">
            {question.topic}
          </span>
        </div>
        <p className="text-base font-medium text-surface-50 mb-4 leading-relaxed">
          {question.question}
        </p>

        <div className="space-y-2">
          {question.options.map((option, i) => {
            let optionStyle =
              "border-surface-700 bg-surface-850 text-surface-200 hover:border-brand-600 hover:text-surface-50";

            if (isAnswered) {
              if (i === question.correctIndex) {
                optionStyle =
                  "border-green-500/60 bg-green-500/10 text-green-300";
              } else if (i === selectedOption) {
                optionStyle = "border-red-500/60 bg-red-500/10 text-red-300";
              } else {
                optionStyle =
                  "border-surface-700 bg-surface-850 text-surface-200/50";
              }
            }

            return (
              <button
                key={i}
                onClick={() => handleSelectOption(i)}
                disabled={isAnswered}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm flex items-center gap-3 ${optionStyle} disabled:cursor-default`}
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-medium">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{option}</span>
                {isAnswered && i === question.correctIndex && (
                  <CheckCircle2 className="ml-auto w-4 h-4 text-green-400 flex-shrink-0" />
                )}
                {isAnswered &&
                  i === selectedOption &&
                  i !== question.correctIndex && (
                    <XCircle className="ml-auto w-4 h-4 text-red-400 flex-shrink-0" />
                  )}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div
            className={`mt-4 p-3 rounded-xl border text-sm animate-fade-in ${
              isCorrect
                ? "bg-green-500/10 border-green-500/30 text-green-200"
                : "bg-amber-500/10 border-amber-500/30 text-amber-200"
            }`}
          >
            <div className="flex items-center gap-2 font-medium mb-1">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Correct!
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  Not quite
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              {question.explanation}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {isAnswered && (
        <div className="px-4 py-3 border-t border-surface-800 animate-fade-in">
          {currentIndex + 1 < activeQuiz.questions.length ? (
            <button
              onClick={handleNext}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium text-sm transition-colors"
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 justify-center text-sm font-medium text-surface-50">
                <Trophy className="w-4 h-4 text-yellow-400" />
                Quiz Complete!{" "}
                {activeQuiz.results.filter((r) => r.correct).length}/
                {activeQuiz.questions.length} correct
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleNext}
                  className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  Finish
                </button>
                <button
                  onClick={generateQuiz}
                  className="flex-1 px-4 py-2 bg-surface-800 hover:bg-surface-700 text-surface-50 rounded-xl font-medium text-sm transition-colors"
                >
                  New Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
