"use client";

import { useState } from "react";
import { GraduationCap, MessageSquare, ClipboardList, BarChart3, Menu, X } from "lucide-react";
import TutorChat from "@/components/TutorChat";
import QuizPanel from "@/components/QuizPanel";
import WeakTopics from "@/components/WeakTopics";
import { useTutorStore } from "@/lib/store";

type Tab = "chat" | "quiz" | "progress";

export default function Home() {
  const {
    state,
    hydrated,
    addMessage,
    updateLastMessage,
    clearMessages,
    recordWeakTopic,
    setActiveQuiz,
    completeQuiz,
    clearWeakTopics,
  } = useTutorStore();

  const [activeTab, setActiveTab] = useState<Tab>("chat");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-brand-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "chat",
      label: "Tutor",
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      id: "quiz",
      label: "Quiz",
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      id: "progress",
      label: "Progress",
      icon: <BarChart3 className="w-4 h-4" />,
      badge: state.weakTopics.length > 0 ? state.weakTopics.length : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-surface-950 flex flex-col">
      {/* Top nav */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-surface-800 bg-surface-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-700/40 flex items-center justify-center">
            <GraduationCap className="w-4.5 h-4.5 text-brand-300" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-surface-50 leading-tight">
              AI Tutor
            </h1>
            <p className="text-[10px] text-surface-200/70 leading-tight hidden sm:block">
              Learn · Quiz · Improve
            </p>
          </div>
        </div>

        {/* Desktop tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-surface-900 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-brand-700 text-white shadow"
                  : "text-surface-200 hover:text-surface-50 hover:bg-surface-800"
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.badge !== undefined && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {tab.badge > 9 ? "9+" : tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Mobile menu */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-surface-800 text-surface-200"
          onClick={() => setSidebarOpen((v) => !v)}
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile tab bar */}
      <div className="flex md:hidden border-b border-surface-800 bg-surface-950">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
              activeTab === tab.id
                ? "text-brand-300 border-b-2 border-brand-500"
                : "text-surface-200/70 border-b-2 border-transparent"
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.badge !== undefined && (
              <span className="absolute top-1 right-[calc(50%-16px)] w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                {tab.badge > 9 ? "9+" : tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Desktop: 3-column layout */}
        <div className="hidden md:flex flex-1 overflow-hidden">
          {/* Tutor Chat - main column */}
          <div className="flex-1 min-w-0 flex flex-col border-r border-surface-800 overflow-hidden">
            <TutorChat
              messages={state.messages}
              onAddMessage={addMessage}
              onUpdateLastMessage={updateLastMessage}
              onClearMessages={clearMessages}
              onTopicDetected={recordWeakTopic}
            />
          </div>

          {/* Quiz Panel */}
          <div className="w-80 flex-shrink-0 flex flex-col border-r border-surface-800 overflow-hidden">
            <QuizPanel
              weakTopics={state.weakTopics}
              activeQuiz={state.activeQuiz}
              onSetActiveQuiz={setActiveQuiz}
              onCompleteQuiz={completeQuiz}
              onRecordWeakTopic={recordWeakTopic}
            />
          </div>

          {/* Progress / Weak Topics */}
          <div className="w-64 flex-shrink-0 flex flex-col overflow-hidden">
            <WeakTopics
              weakTopics={state.weakTopics}
              quizSessions={state.quizSessions}
              onClear={clearWeakTopics}
            />
          </div>
        </div>

        {/* Mobile: tab-based single column */}
        <div className="flex md:hidden flex-1 overflow-hidden">
          {activeTab === "chat" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <TutorChat
                messages={state.messages}
                onAddMessage={addMessage}
                onUpdateLastMessage={updateLastMessage}
                onClearMessages={clearMessages}
                onTopicDetected={recordWeakTopic}
              />
            </div>
          )}
          {activeTab === "quiz" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <QuizPanel
                weakTopics={state.weakTopics}
                activeQuiz={state.activeQuiz}
                onSetActiveQuiz={setActiveQuiz}
                onCompleteQuiz={completeQuiz}
                onRecordWeakTopic={recordWeakTopic}
              />
            </div>
          )}
          {activeTab === "progress" && (
            <div className="flex-1 flex flex-col overflow-hidden">
              <WeakTopics
                weakTopics={state.weakTopics}
                quizSessions={state.quizSessions}
                onClear={clearWeakTopics}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
