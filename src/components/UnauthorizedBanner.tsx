"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, X } from "lucide-react";

export function UnauthorizedBanner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isUnauthorized = searchParams.get("error") === "unauthorized";
  const [visible, setVisible] = useState(isUnauthorized);

  useEffect(() => {
    if (isUnauthorized) {
      setVisible(true);
    }
  }, [isUnauthorized]);

  if (!visible) return null;

  const handleClose = () => {
    setVisible(false);
    router.replace("/", { scroll: false });
  };

  return (
    <div
      role="alert"
      className="border-b border-red-200 bg-red-50 px-4 py-3 text-red-800"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium sm:text-base">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>관리자 권한이 없습니다.</span>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="안내 닫기"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-red-700 hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
