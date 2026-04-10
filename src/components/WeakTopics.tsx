"use client";

import { TrendingDown, X, BarChart3 } from "lucide-react";
import type { WeakTopic, QuizSession } from "@/types";

interface WeakTopicsProps {
  weakTopics: WeakTopic[];
  quizSessions: QuizSession[];
  onClear: () => void;
}

function getAccuracyForTopic(topic: string, sessions: QuizSession[]): number | null {
  const allResults = sessions.flatMap((s) => s.results);
  const topicResults = allResults.filter(
    (r) => r.topic.toLowerCase() === topic.toLowerCase()
  );
  if (topicResults.length === 0) return null;
  return Math.round(
    (topicResults.filter((r) => r.correct).length / topicResults.length) * 100
  );
}

function strengthBar(count: number, max: number) {
  const pct = Math.min((count / Math.max(max, 1)) * 100, 100);
  return pct;
}

export default function WeakTopics({
  weakTopics,
  quizSessions,
  onClear,
}: WeakTopicsProps) {
  const maxCount = Math.max(...weakTopics.map((t) => t.count), 1);

  // Total quiz stats
  const allResults = quizSessions.flatMap((s) => s.results);
  const totalAnswered = allResults.length;
  const totalCorrect = allResults.filter((r) => r.correct).length;
  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-brand-400" />
          <span className="font-semibold text-surface-50">Progress</span>
        </div>
        {weakTopics.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-surface-200 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-surface-800"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Overall stats */}
        {overallAccuracy !== null && (
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-surface-850 rounded-xl border border-surface-800 p-3 text-center">
              <p className="text-2xl font-bold text-surface-50">
                {overallAccuracy}%
              </p>
              <p className="text-xs text-surface-200 mt-0.5">Accuracy</p>
            </div>
            <div className="bg-surface-850 rounded-xl border border-surface-800 p-3 text-center">
              <p className="text-2xl font-bold text-surface-50">
                {quizSessions.length}
              </p>
              <p className="text-xs text-surface-200 mt-0.5">Quizzes</p>
            </div>
          </div>
        )}

        {/* Weak Topics */}
        {weakTopics.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-brand-700/20 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-brand-400/60" />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-50 mb-1">
                No weak topics yet
              </p>
              <p className="text-xs text-surface-200 max-w-[180px]">
                As you ask questions and take quizzes, weak areas will appear
                here.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs text-surface-200/70 uppercase tracking-wide mb-3">
              Areas to improve
            </p>
            <div className="space-y-3">
              {weakTopics.map((topic) => {
                const accuracy = getAccuracyForTopic(topic.topic, quizSessions);
                const barWidth = strengthBar(topic.count, maxCount);

                return (
                  <div key={topic.topic} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-surface-50 font-medium truncate max-w-[140px]">
                        {topic.topic}
                      </span>
                      <div className="flex items-center gap-2">
                        {accuracy !== null && (
                          <span
                            className={`text-xs font-medium ${
                              accuracy >= 70
                                ? "text-green-400"
                                : accuracy >= 40
                                ? "text-yellow-400"
                                : "text-red-400"
                            }`}
                          >
                            {accuracy}%
                          </span>
                        )}
                        <span className="text-xs text-surface-200">
                          ×{topic.count}
                        </span>
                      </div>
                    </div>
                    <div className="h-1 bg-surface-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-500 to-brand-500 rounded-full transition-all duration-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quiz history */}
        {quizSessions.length > 0 && (
          <div>
            <p className="text-xs text-surface-200/70 uppercase tracking-wide mb-3">
              Quiz History
            </p>
            <div className="space-y-2">
              {[...quizSessions]
                .reverse()
                .slice(0, 5)
                .map((session) => {
                  const correct = session.results.filter(
                    (r) => r.correct
                  ).length;
                  const total = session.questions.length;
                  const pct =
                    total > 0 ? Math.round((correct / total) * 100) : 0;
                  const date = new Date(session.startedAt);
                  return (
                    <div
                      key={session.id}
                      className="flex items-center justify-between px-3 py-2 bg-surface-850 rounded-lg border border-surface-800"
                    >
                      <span className="text-xs text-surface-200">
                        {date.toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="text-xs font-medium text-surface-50">
                        {correct}/{total}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          pct >= 70
                            ? "text-green-400"
                            : pct >= 40
                            ? "text-yellow-400"
                            : "text-red-400"
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
