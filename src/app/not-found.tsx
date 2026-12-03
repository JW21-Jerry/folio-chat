import Link from "next/link";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white">
      <Header backHref="/" backLabel="목록으로" />
      <main className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-sm font-semibold text-[#4F46E5]">404</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          페이지를 찾을 수 없어요
        </h1>
        <p className="mt-3 text-base text-gray-600">
          요청하신 프로젝트가 삭제되었거나 주소가 잘못되었습니다.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#4F46E5] px-6 py-2.5 text-base font-medium text-white transition-colors hover:bg-[#4338CA]"
        >
          메인으로 돌아가기
        </Link>
      </main>
    </div>
  );
}
