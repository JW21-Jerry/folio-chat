"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight, MessageSquare, Send, X } from "lucide-react";
import type { ChatMessage } from "@/types/portfolio";

const RECOMMENDED_QUESTIONS = [
  "대표 프로젝트는 뭐예요?",
  "주로 쓰는 기술 스택은?",
  "팀 프로젝트에서 어떤 역할을 맡았어요?",
  "가장 어려웠던 문제와 해결 방법은?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: "안녕하세요! 제 포트폴리오에 대해 궁금한 걸 물어보세요.",
  showSuggestions: true,
};

const MAX_QUESTION_LENGTH = 300;

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mobileViewportHeight, setMobileViewportHeight] = useState<number | null>(
    null,
  );

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 모바일 가상 키보드 대응 (VisualViewport) + 배경 스크롤 잠금
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    const updateViewport = () => {
      if (window.innerWidth < 640 && window.visualViewport) {
        setMobileViewportHeight(window.visualViewport.height);
      } else {
        setMobileViewportHeight(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.addEventListener("resize", updateViewport);
    updateViewport();

    // 모바일 전체화면일 때 바디 스크롤 잠금
    const prevOverflow = document.body.style.overflow;
    if (window.innerWidth < 640) {
      document.body.style.overflow = "hidden";
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.visualViewport?.removeEventListener("resize", updateViewport);
      window.removeEventListener("resize", updateViewport);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  // 새 메시지 시 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const clipped = trimmed.slice(0, MAX_QUESTION_LENGTH);
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: clipped,
    };

    // 최근 대화 6개만 서버로 전달 (초기 안내 메시지 제외)
    const recentHistory = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clipped,
          history: recentHistory,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        reply?: string;
        error?: string;
        outOfScope?: boolean;
        showSuggestions?: boolean;
        relatedProjectId?: string | null;
        relatedProjectTitle?: string | null;
      } | null;

      const assistantReply =
        data?.reply ||
        data?.error ||
        "지금은 답변이 어려워요. 잠시 후 다시 시도해 주세요.";

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: assistantReply,
          relatedProjectId: data?.relatedProjectId ?? null,
          relatedProjectTitle: data?.relatedProjectTitle ?? null,
          showSuggestions: Boolean(data?.outOfScope || data?.showSuggestions),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: "지금은 답변이 어려워요. 잠시 후 다시 시도해 주세요.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <>
      {/* 우측 하단 플로팅 챗봇 열기 버튼 */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Folio Chat AI 챗봇 열기"
          aria-expanded={isOpen}
          className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 hover:bg-[#4338CA] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <MessageSquare className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {/* 챗봇 패널 (모바일 전체화면 / 데스크톱 우측 하단 플로팅) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Folio Chat AI 챗봇"
          style={
            mobileViewportHeight
              ? { height: `${mobileViewportHeight}px` }
              : undefined
          }
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col bg-white sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(640px,calc(100vh-40px))] sm:w-[396px] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-gray-200 sm:shadow-2xl"
        >
          {/* 챗봇 헤더 */}
          <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#4F46E5] text-white">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight text-gray-900">
                Folio Chat AI
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="챗봇 닫기"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* 메시지 영역 */}
          <div
            className="flex-1 space-y-4 overflow-y-auto px-4 py-5"
            aria-live="polite"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed break-words ${
                      isUser
                        ? "rounded-tr-sm bg-[#4F46E5] text-white"
                        : "rounded-tl-sm bg-[#F5F3FF] text-gray-900"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="prose prose-base max-w-none text-gray-900 prose-p:my-0 prose-p:leading-relaxed prose-strong:font-semibold prose-strong:text-gray-900 prose-code:rounded prose-code:bg-white prose-code:px-1 prose-code:text-sm prose-code:text-[#4F46E5] prose-code:before:content-none prose-code:after:content-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {/* 관련 프로젝트 링크 버튼 */}
                  {!isUser && msg.relatedProjectId && (
                    <Link
                      href={`/projects/${msg.relatedProjectId}`}
                      onClick={() => {
                        if (window.innerWidth < 640) {
                          setIsOpen(false);
                        }
                      }}
                      className="mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#4F46E5] bg-white px-4 py-2 text-sm font-semibold text-[#4F46E5] transition-colors hover:bg-[#F5F3FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      <span>
                        {msg.relatedProjectTitle
                          ? `${msg.relatedProjectTitle} 보기`
                          : "프로젝트 보기"}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  {/* 추천 질문 버튼 (초기 환영 / 범위 외 안내 / 인사 시) */}
                  {!isUser && msg.showSuggestions && (
                    <div className="mt-3 flex flex-col items-start gap-2">
                      {RECOMMENDED_QUESTIONS.map((q) => (
                        <button
                          key={`${msg.id}-${q}`}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendQuestion(q)}
                          className="min-h-[44px] rounded-full border border-gray-200 bg-white px-4 py-2 text-left text-sm font-medium text-gray-800 shadow-2xs transition-colors hover:border-indigo-300 hover:bg-[#F5F3FF] hover:text-[#4F46E5] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#F5F3FF] px-4 py-3 text-base text-gray-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#4F46E5] [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#4F46E5]" />
                    <span className="sr-only">답변을 생성하고 있습니다</span>
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 하단 입력 폼 */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-gray-100 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="folio-chat-input" className="sr-only">
                포트폴리오에 대해 질문 입력
              </label>
              <input
                ref={inputRef}
                id="folio-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_QUESTION_LENGTH}
                disabled={isLoading}
                placeholder="포트폴리오에 대해 질문해 보세요..."
                className="min-h-[44px] flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-500 focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="질문 보내기"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-white transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:bg-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {input.length >= 240 && (
              <p className="mt-1.5 text-right text-xs text-gray-600">
                {input.length} / {MAX_QUESTION_LENGTH}자
              </p>
            )}
          </form>
        </div>
      )}
    </>
  );
}
