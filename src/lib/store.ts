"use client";

import { useCallback, useState } from "react";
import type { Message, QuizSession, TutorState, WeakTopic } from "@/types";

const STORAGE_KEY = "ai-tutor-state";

const defaultState: TutorState = {
  messages: [],
  weakTopics: [],
  quizSessions: [],
  activeQuiz: null,
};

function loadState(): TutorState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return JSON.parse(raw) as TutorState;
  } catch {
    return defaultState;
  }
}

function saveState(state: TutorState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded or private browsing
  }
}

export function useTutorStore() {
  const [state, setState] = useState<TutorState>(() => loadState());
  const [hydrated] = useState(true);

  const updateState = useCallback((updater: (prev: TutorState) => TutorState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const addMessage = useCallback(
    (message: Message) => {
      updateState((prev) => ({
        ...prev,
        messages: [...prev.messages, message],
      }));
    },
    [updateState]
  );

  const updateLastMessage = useCallback(
    (content: string) => {
      updateState((prev) => {
        const msgs = [...prev.messages];
        if (msgs.length === 0) return prev;
        msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content };
        return { ...prev, messages: msgs };
      });
    },
    [updateState]
  );

  const clearMessages = useCallback(() => {
    updateState((prev) => ({ ...prev, messages: [] }));
  }, [updateState]);

  const recordWeakTopic = useCallback(
    (topic: string) => {
      updateState((prev) => {
        const existing = prev.weakTopics.find(
          (t) => t.topic.toLowerCase() === topic.toLowerCase()
        );
        if (existing) {
          return {
            ...prev,
            weakTopics: prev.weakTopics.map((t) =>
              t.topic.toLowerCase() === topic.toLowerCase()
                ? { ...t, count: t.count + 1, lastSeen: Date.now() }
                : t
            ),
          };
        }
        const newTopic: WeakTopic = {
          topic,
          count: 1,
          lastSeen: Date.now(),
        };
        return {
          ...prev,
          weakTopics: [...prev.weakTopics, newTopic].sort(
            (a, b) => b.count - a.count
          ),
        };
      });
    },
    [updateState]
  );

  const setActiveQuiz = useCallback(
    (quiz: QuizSession | null) => {
      updateState((prev) => ({ ...prev, activeQuiz: quiz }));
    },
    [updateState]
  );

  const completeQuiz = useCallback(
    (quiz: QuizSession) => {
      updateState((prev) => ({
        ...prev,
        activeQuiz: null,
        quizSessions: [
          ...prev.quizSessions,
          { ...quiz, completedAt: Date.now() },
        ],
      }));
    },
    [updateState]
  );

  const clearWeakTopics = useCallback(() => {
    updateState((prev) => ({ ...prev, weakTopics: [] }));
  }, [updateState]);

  return {
    state,
    hydrated,
    addMessage,
    updateLastMessage,
    clearMessages,
    recordWeakTopic,
    setActiveQuiz,
    completeQuiz,
    clearWeakTopics,
  };
}
