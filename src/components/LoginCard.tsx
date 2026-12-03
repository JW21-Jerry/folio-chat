"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface LoginCardProps {
  initialError?: string;
}

export function LoginCard({ initialError }: LoginCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(
    initialError === "auth_failed"
      ? {
          type: "error",
          message:
            "로그인 링크가 만료되었거나 인증에 실패했습니다. 다시 시도해 주세요.",
        }
      : initialError === "setup"
        ? {
            type: "error",
            message:
              "Supabase 환경변수가 설정되지 않았습니다. .env.local을 확인해 주세요.",
          }
        : null,
  );

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFeedback({ type: "error", message: "이메일 주소를 입력해 주세요." });
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setFeedback({
        type: "error",
        message:
          "Supabase가 아직 연결되지 않았습니다. .env.local 설정을 확인해 주세요.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setFeedback({
          type: "error",
          message: `로그인 링크 발송에 실패했습니다. (${error.message})`,
        });
      } else {
        setFeedback({
          type: "success",
          message:
            "입력하신 이메일로 로그인 링크(매직링크)를 보냈습니다. 메일함에서 링크를 클릭해 로그인해 주세요.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "로그인 링크 발송 중 오류가 발생했습니다.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-lg shadow-gray-200/50 sm:p-9">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F3FF] text-[#4F46E5]">
        <ShieldCheck className="h-7 w-7" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-2xl font-bold tracking-tight text-gray-900">
        관리자 로그인
      </h1>
      <p className="mt-2.5 text-base leading-relaxed text-gray-600">
        포트폴리오 프로젝트와 프로필을 관리하려면 관리자 이메일로 매직링크를 받아
        로그인하세요.
      </p>

      {feedback && (
        <div
          role="alert"
          className={`mt-5 rounded-xl px-4 py-3 text-left text-sm font-medium ${
            feedback.type === "error"
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={handleMagicLinkLogin} className="mt-7 space-y-3 text-left">
        <div>
          <label
            htmlFor="admin-magic-email"
            className="block text-sm font-medium text-gray-700"
          >
            관리자 이메일
          </label>
          <input
            id="admin-magic-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="mt-1.5 min-h-[48px] w-full rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-gray-900 placeholder:text-gray-500 focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-5 py-3 text-base font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{isLoading ? "발송 중..." : "이메일로 매직링크 받기"}</span>
        </button>
      </form>

      <div className="mt-5">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          메인으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
