"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProjectCarouselProps {
  title: string;
  images: string[];
}

export function ProjectCarousel({ title, images }: ProjectCarouselProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/projects/folio-chat-1.svg"];
  const [currentIndex, setCurrentIndex] = useState(0);

  const goPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-[#F8F7FF] shadow-xs">
        <div className="relative aspect-[16/10] w-full">
          <Image
            src={safeImages[currentIndex]}
            alt={`${title} 스크린샷 ${currentIndex + 1}`}
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            priority={currentIndex === 0}
            className="object-cover"
          />
        </div>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="이전 스크린샷 보기"
              className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md backdrop-blur-xs transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="다음 스크린샷 보기"
              className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md backdrop-blur-xs transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 bg-white px-4 py-3 text-sm text-gray-600">
          <span>
            {currentIndex + 1} / {safeImages.length} · {title} 화면{" "}
            {currentIndex + 1}
          </span>
        </div>
      </div>

      {safeImages.length > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-1"
          role="tablist"
          aria-label="스크린샷 선택"
        >
          {safeImages.map((img, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1}번째 스크린샷`}
                onClick={() => setCurrentIndex(idx)}
                className="inline-flex h-11 min-w-[44px] items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-full"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    isActive
                      ? "w-7 bg-[#4F46E5]"
                      : "w-2 bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
