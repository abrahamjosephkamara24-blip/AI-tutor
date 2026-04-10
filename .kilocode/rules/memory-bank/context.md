# Active Context: AI Tutor App

## Current State

**App Status**: ✅ Fully built and functional

The app is an AI-powered tutor with step-by-step explanations, weak-topic detection, and auto-generated quizzes. It uses GPT-4o mini via the AI SDK.

## Recently Completed

- [x] Base Next.js 16 setup with App Router
- [x] TypeScript configuration with strict mode
- [x] Tailwind CSS 4 integration
- [x] ESLint configuration
- [x] Memory bank documentation
- [x] Recipe system for common features
- [x] AI Tutor app built end-to-end:
  - Installed: `ai`, `@ai-sdk/openai`, `lucide-react`, `react-markdown`, `remark-gfm`
  - `src/types/index.ts` — shared TS types (Message, WeakTopic, QuizQuestion, QuizSession)
  - `src/lib/store.ts` — localStorage-backed client state hook
  - `src/app/api/tutor/route.ts` — streaming text API (edge runtime, GPT-4o mini)
  - `src/app/api/quiz/route.ts` — quiz generation API (JSON, GPT-4o mini)
  - `src/components/TutorChat.tsx` — streaming chat with markdown rendering
  - `src/components/QuizPanel.tsx` — interactive multiple-choice quiz
  - `src/components/WeakTopics.tsx` — topic progress tracker with accuracy
  - `src/app/page.tsx` — 3-column desktop / tabbed mobile layout

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Main app shell (3-col desktop / tabs mobile) | ✅ Built |
| `src/app/layout.tsx` | Root layout with AI Tutor metadata | ✅ Built |
| `src/app/globals.css` | Custom theme tokens + prose styles | ✅ Built |
| `src/app/api/tutor/route.ts` | Streaming tutor API (edge) | ✅ Built |
| `src/app/api/quiz/route.ts` | Quiz generation API | ✅ Built |
| `src/components/TutorChat.tsx` | Chat with streaming + markdown | ✅ Built |
| `src/components/QuizPanel.tsx` | Auto-generated quizzes | ✅ Built |
| `src/components/WeakTopics.tsx` | Weak topic tracking + stats | ✅ Built |
| `src/types/index.ts` | Shared TypeScript types | ✅ Built |
| `src/lib/store.ts` | localStorage state hook | ✅ Built |
| `.kilocode/` | AI context & recipes | ✅ Ready |

## How It Works

1. **Tutor Chat**: User asks a question → GPT-4o mini streams a step-by-step explanation in Markdown. The response includes a `TOPIC: X` tag that is parsed client-side to record which topic was covered.
2. **Weak Topic Detection**: When the user answers a quiz question incorrectly, that topic's count is incremented. Topics are sorted by struggle frequency.
3. **Auto Quiz**: `/api/quiz` is called with the top weak topics → GPT-4o mini generates 5 MCQ questions → user answers interactively with instant feedback and explanations.
4. **Progress Panel**: Shows overall accuracy, quiz history, and per-topic accuracy bars.

## Environment Variables Required

```
OPENAI_API_KEY=sk-...
```

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-04-10 | Built full AI Tutor app (chat, quiz, progress tracking) |
