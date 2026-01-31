"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  triggerFirstOpen,
  clearFirstOpenTrigger,
  markIntroductionSeen,
  setCurrentSessionId,
} from "@/store/slices/healerSlice";

// Types
export interface PageContext {
  pageType: "dashboard" | "course" | "qcm" | "series" | "qbank" | "flashcards" | "analytics" | "settings" | "other";
  pageTitle: string;
  courseId?: number;
  courseName?: string;
  specialtyId?: number;
  specialtyName?: string;
  qcmId?: number;
  qcmTitle?: string;
  lessonId?: number;
  lessonTitle?: string;
  chapterName?: string;
  questionText?: string;
  questionId?: number;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface HealerContextType {
  // UI State
  isOpen: boolean;
  isFirstTimeOpen: boolean;

  // Chat State
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  streamingContent: string;
  error: string | null;

  // Page Context (auto-detected)
  pageContext: PageContext;

  // Quick Actions (generated from context)
  quickActions: QuickAction[];

  // Actions
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  sendMessage: (content: string) => Promise<void>;
  selectQuickAction: (action: QuickAction) => void;
  clearChat: () => void;

  // Context injection
  updatePageContext: (context: Partial<PageContext>) => void;

  // First-time trigger
  triggerFirstTimeOpen: () => void;
}

const HealerContext = createContext<HealerContextType | null>(null);

// Quick actions by page type
const quickActionsByPageType: Record<string, QuickAction[]> = {
  course: [
    { id: "summarize", label: "Summarize this chapter", icon: "AutoAwesome" },
    { id: "quiz-me", label: "Quiz me on this topic", icon: "Quiz" },
    { id: "explain", label: "Explain key concepts", icon: "Lightbulb" },
    { id: "clinical-cases", label: "Related clinical cases", icon: "MedicalServices" },
  ],
  qcm: [
    { id: "explain-answer", label: "Explain correct answer", icon: "CheckCircle" },
    { id: "why-wrong", label: "Why other options are wrong", icon: "Cancel" },
    { id: "related-concepts", label: "Related concepts", icon: "Link" },
    { id: "mnemonics", label: "Memory tricks", icon: "Psychology" },
  ],
  series: [
    { id: "explain-answer", label: "Explain correct answer", icon: "CheckCircle" },
    { id: "why-wrong", label: "Why other options are wrong", icon: "Cancel" },
    { id: "related-concepts", label: "Related concepts", icon: "Link" },
    { id: "mnemonics", label: "Memory tricks", icon: "Psychology" },
  ],
  qbank: [
    { id: "weak-areas", label: "Analyze my weak areas", icon: "TrendingDown" },
    { id: "study-plan", label: "Suggest study plan", icon: "EventNote" },
    { id: "similar-questions", label: "Similar questions", icon: "ContentCopy" },
    { id: "explain-concept", label: "Explain this concept", icon: "Lightbulb" },
  ],
  analytics: [
    { id: "interpret-progress", label: "Interpret my progress", icon: "Analytics" },
    { id: "improvement-tips", label: "Improvement tips", icon: "TrendingUp" },
    { id: "weak-areas", label: "Analyze weak areas", icon: "TrendingDown" },
    { id: "study-plan", label: "Create study plan", icon: "EventNote" },
  ],
  flashcards: [
    { id: "explain-card", label: "Explain this card", icon: "Info" },
    { id: "related-cards", label: "Related concepts", icon: "Link" },
    { id: "mnemonics", label: "Memory tricks", icon: "Psychology" },
    { id: "quiz-me", label: "Quiz me", icon: "Quiz" },
  ],
  dashboard: [
    { id: "help-navigate", label: "Help me navigate", icon: "Explore" },
    { id: "find-courses", label: "Find courses", icon: "School" },
    { id: "study-tips", label: "Study tips", icon: "Lightbulb" },
    { id: "ask-question", label: "Ask a question", icon: "QuestionAnswer" },
  ],
  other: [
    { id: "help-navigate", label: "Help me navigate", icon: "Explore" },
    { id: "find-courses", label: "Find courses", icon: "School" },
    { id: "study-tips", label: "Study tips", icon: "Lightbulb" },
    { id: "ask-question", label: "Ask a question", icon: "QuestionAnswer" },
  ],
  settings: [
    { id: "help-settings", label: "Help with settings", icon: "Settings" },
    { id: "account-help", label: "Account help", icon: "Person" },
    { id: "platform-features", label: "Platform features", icon: "Info" },
    { id: "ask-question", label: "Ask a question", icon: "QuestionAnswer" },
  ],
};

// Helper to detect page context from pathname
function detectPageType(pathname: string): PageContext["pageType"] {
  if (pathname.includes("/courses/") || pathname.includes("/lessons/")) return "course";
  if (pathname.includes("/exams/") && pathname.includes("/qcm")) return "qcm";
  if (pathname.includes("/series/")) return "series";
  if (pathname.includes("/qbank")) return "qbank";
  if (pathname.includes("/flashcards")) return "flashcards";
  if (pathname.includes("/analytics")) return "analytics";
  if (pathname.includes("/settings")) return "settings";
  if (pathname.includes("/dashboard") || pathname === "/") return "dashboard";
  return "other";
}

function getPageTitle(pageType: PageContext["pageType"]): string {
  const titles: Record<string, string> = {
    dashboard: "Dashboard",
    course: "Course",
    qcm: "QCM",
    series: "Series",
    qbank: "Question Bank",
    flashcards: "Flashcards",
    analytics: "Analytics",
    settings: "Settings",
    other: "HEAL Platform",
  };
  return titles[pageType] || "HEAL Platform";
}

interface HealerProviderProps {
  children: ReactNode;
}

export function HealerProvider({ children }: HealerProviderProps) {
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  // Redux state
  const { shouldTriggerFirstOpen, hasSeenIntroduction, currentSessionId } = useAppSelector(
    (state) => state.healer
  );
  const contentState = useAppSelector((state) => state.content);

  // Local state - persist isOpen across navigation
  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("healerChatOpen");
      return stored === "true";
    }
    return false;
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [manualContext, setManualContext] = useState<Partial<PageContext>>({});

  // Detect page context
  const pageContext = useMemo<PageContext>(() => {
    const pageType = detectPageType(pathname);

    return {
      pageType,
      pageTitle: getPageTitle(pageType),
      // Merge with content state and manual overrides
      ...manualContext,
    };
  }, [pathname, contentState, manualContext]);

  // Generate quick actions based on context
  const quickActions = useMemo<QuickAction[]>(() => {
    return quickActionsByPageType[pageContext.pageType] || quickActionsByPageType.other;
  }, [pageContext.pageType]);

  // Is first time opening (show welcome message)
  const isFirstTimeOpen = !hasSeenIntroduction;

  // Handle first-time trigger from onboarding
  useEffect(() => {
    if (shouldTriggerFirstOpen && !isOpen) {
      setIsOpen(true);
      dispatch(clearFirstOpenTrigger());
    }
  }, [shouldTriggerFirstOpen, isOpen, dispatch]);

  // Persist isOpen state to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("healerChatOpen", isOpen.toString());
    }
  }, [isOpen]);

  // Actions
  const openChat = useCallback(() => {
    setIsOpen(true);
    setError(null);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => !prev);
    if (!isOpen) {
      setError(null);
    }
  }, [isOpen]);

  const triggerFirstTimeOpenAction = useCallback(() => {
    dispatch(triggerFirstOpen());
  }, [dispatch]);

  const updatePageContext = useCallback((context: Partial<PageContext>) => {
    setManualContext((prev) => ({ ...prev, ...context }));
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    setStreamingContent("");
  }, []);

  // Send message with streaming
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading || isStreaming) return;

    // Mark introduction as seen on first message
    if (isFirstTimeOpen) {
      dispatch(markIntroductionSeen());
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/healer/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: content.trim(),
          context: pageContext,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setIsLoading(false);
      setIsStreaming(true);
      setStreamingContent("");

      // Create a placeholder for the streaming message
      const assistantMessageId = `assistant-${Date.now()}`;
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
        isStreaming: true,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              // Unescape newlines
              const text = data.replace(/\\n/g, "\n").replace(/\\r/g, "\r");
              fullContent += text;
              setStreamingContent(fullContent);

              // Update the message in real-time
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: fullContent }
                    : msg
                )
              );
            } else if (line.startsWith("event: session")) {
              // Extract session ID
              const nextLine = lines[lines.indexOf(line) + 1];
              if (nextLine?.startsWith("data: ")) {
                const sessionId = nextLine.slice(6);
                dispatch(setCurrentSessionId(sessionId));
              }
            } else if (line.startsWith("event: error")) {
              const nextLine = lines[lines.indexOf(line) + 1];
              if (nextLine?.startsWith("data: ")) {
                throw new Error(nextLine.slice(6));
              }
            }
          }
        }
      }

      // Mark streaming as complete
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, isStreaming: false }
            : msg
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
      // Remove the loading placeholder if there was an error
      setMessages((prev) => prev.filter((msg) => !msg.isStreaming));
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingContent("");
    }
  }, [isLoading, isStreaming, isFirstTimeOpen, pageContext, dispatch]);

  // Handle quick action selection
  const selectQuickAction = useCallback((action: QuickAction) => {
    // Generate a natural prompt based on the action and context
    let prompt = "";

    switch (action.id) {
      case "summarize":
        prompt = pageContext.chapterName
          ? `Please summarize the chapter "${pageContext.chapterName}" for me.`
          : "Please summarize what I'm currently studying.";
        break;
      case "quiz-me":
        prompt = pageContext.courseName
          ? `Create a quick quiz about ${pageContext.courseName} for me.`
          : "Create a quick quiz about what I'm currently studying.";
        break;
      case "explain":
        prompt = "Explain the key concepts I should understand from this content.";
        break;
      case "clinical-cases":
        prompt = "What are some relevant clinical cases related to this topic?";
        break;
      case "explain-answer":
        prompt = pageContext.questionText
          ? `Explain why the correct answer is correct for this question: "${pageContext.questionText.substring(0, 100)}..."`
          : "Explain why the correct answer is correct for the current question.";
        break;
      case "why-wrong":
        prompt = "Why are the other answer options incorrect?";
        break;
      case "related-concepts":
        prompt = "What related concepts should I also understand?";
        break;
      case "mnemonics":
        prompt = "Can you give me a mnemonic or memory trick to remember this?";
        break;
      case "weak-areas":
        prompt = "Analyze my performance and tell me what areas I need to improve.";
        break;
      case "study-plan":
        prompt = "Suggest a study plan based on my current progress and weak areas.";
        break;
      case "similar-questions":
        prompt = "What similar questions should I practice?";
        break;
      case "explain-concept":
        prompt = "Explain the main concept being tested here.";
        break;
      case "interpret-progress":
        prompt = "Help me interpret my progress and what it means for my preparation.";
        break;
      case "improvement-tips":
        prompt = "What specific tips can you give me to improve my performance?";
        break;
      case "help-navigate":
        prompt = "Help me navigate the platform and find what I need.";
        break;
      case "find-courses":
        prompt = "Help me find courses relevant to my studies.";
        break;
      case "study-tips":
        prompt = "What study tips do you have for medical exam preparation?";
        break;
      case "explain-card":
        prompt = "Explain the concept on this flashcard in more detail.";
        break;
      case "related-cards":
        prompt = "What related concepts should I also study?";
        break;
      case "help-settings":
        prompt = "Help me with my account settings.";
        break;
      case "account-help":
        prompt = "I need help with my account.";
        break;
      case "platform-features":
        prompt = "What features does this platform offer?";
        break;
      default:
        prompt = action.label;
    }

    sendMessage(prompt);
  }, [pageContext, sendMessage]);

  const value = useMemo<HealerContextType>(
    () => ({
      isOpen,
      isFirstTimeOpen,
      messages,
      isLoading,
      isStreaming,
      streamingContent,
      error,
      pageContext,
      quickActions,
      openChat,
      closeChat,
      toggleChat,
      sendMessage,
      selectQuickAction,
      clearChat,
      updatePageContext,
      triggerFirstTimeOpen: triggerFirstTimeOpenAction,
    }),
    [
      isOpen,
      isFirstTimeOpen,
      messages,
      isLoading,
      isStreaming,
      streamingContent,
      error,
      pageContext,
      quickActions,
      openChat,
      closeChat,
      toggleChat,
      sendMessage,
      selectQuickAction,
      clearChat,
      updatePageContext,
      triggerFirstTimeOpenAction,
    ]
  );

  return (
    <HealerContext.Provider value={value}>
      {children}
    </HealerContext.Provider>
  );
}

export function useHealer() {
  const context = useContext(HealerContext);
  if (!context) {
    throw new Error("useHealer must be used within a HealerProvider");
  }
  return context;
}

export default HealerContext;
