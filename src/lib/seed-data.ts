import type { DailyStat, Profile, Project } from "@/types/portfolio";

export const DEFAULT_PROFILE: Profile = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "김진욱",
  headline: "사용자를 먼저 생각하는 주니어 개발자",
  about:
    "복잡한 문제를 단순하고 직관적인 웹 경험으로 풀어내는 소프트웨어학과 4학년 개발자입니다. Next.js, TypeScript, Supabase를 중심으로 사용자 중심의 서비스를 설계하고 배포해 왔습니다.",
  skills: ["Next.js", "TypeScript", "Supabase", "Python", "Tailwind CSS"],
  email: "jinwook.kim@example.com",
  github_url: "https://github.com/jinwookkim",
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "Folio Chat",
    summary:
      "방문자가 AI 챗봇에게 개발자 경력과 프로젝트 맥락을 질문할 수 있는 인터랙티브 포트폴리오",
    period: "2026.09 ~ 2026.10 (6주)",
    role: "3인 팀 (프론트엔드 2 · 백엔드 1) / 프론트엔드 리드 · UI/UX 설계",
    tech_tags: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    description: `## 프로젝트 배경
정적인 이력서나 노션 페이지는 방문자가 궁금한 기술적 의사결정 과정을 바로 찾기 어렵습니다. Folio Chat은 DB에 저장된 포트폴리오 데이터를 기반으로 채용 담당자가 궁금한 점을 자연어로 질문하면 근거 프로젝트와 함께 답변하도록 설계했습니다.

## 핵심 구현 내용
- **AI 포트폴리오 챗봇**: Gemini Flash 모델을 서버 Route Handler에서만 호출해 API 키를 보호하고, 등록된 프로젝트 데이터만 근거로 1인칭 답변을 제공합니다.
- **3중 관리자 접근 제어**: Next.js Middleware, 관리자 API, Supabase RLS 3단계로 관리자 페이지를 안전하게 보호합니다.
- **모바일 우선 반응형 UI**: 360px 화면에서도 깨지지 않는 1열 카드 그리드와 전체화면 챗봇 오버레이를 구현했습니다.

## 트러블슈팅 및 성과
모바일 Safari에서 하단 플로팅 버튼과 가상 키보드가 겹치는 문제를 \`100dvh\`와 \`VisualViewport\` 높이 감지로 해결했으며, 배포 후 평균 체류 시간이 2분 40초로 증가했습니다.`,
    images: [
      "/images/projects/folio-chat-1.svg",
      "/images/projects/folio-chat-2.svg",
      "/images/projects/folio-chat-3.svg",
    ],
    github_url: "https://github.com/jinwookkim/folio-chat",
    demo_url: "https://folio-chat.vercel.app",
    is_featured: true,
    sort_order: 1,
    created_at: "2026-10-15T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "모자코 타이머",
    summary:
      "실시간 접속 상태를 공유하며 함께 집중 시간을 기록하는 스터디 룸 웹 서비스",
    period: "2026.05 ~ 2026.07 (8주)",
    role: "4인 팀 / 풀스택 개발 · Supabase Realtime 연동",
    tech_tags: ["Next.js", "TypeScript", "Supabase"],
    description: `## 프로젝트 배경
혼자 공부할 때 집중력이 쉽게 흐트러지는 문제를 해결하기 위해, 친구들과 실시간으로 포모도로 타이머를 공유하는 스터디 룸 서비스를 개발했습니다.

## 핵심 구현 내용
- **Supabase Realtime Presence**: 방에 접속한 멤버의 집중·휴식 상태를 1초 이내로 동기화했습니다.
- **주간 학습 리포트**: 일별 집중 시간을 자동 집계해 학습 패턴을 한눈에 볼 수 있게 구성했습니다.

## 트러블슈팅 및 성과
브라우저 백그라운드 탭에서 \`setInterval\`이 지연되는 문제를 서버 타임스탬프 기반 보정 로직으로 해결해 오차를 0.2초 이내로 줄였습니다.`,
    images: ["/images/projects/mozaco-timer.svg"],
    github_url: "https://github.com/jinwookkim/mozaco-timer",
    demo_url: "https://mozaco-timer.vercel.app",
    is_featured: false,
    sort_order: 2,
    created_at: "2026-07-20T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "SQL Lens",
    summary:
      "자연어 질문을 PostgreSQL 쿼리로 변환하고 테이블 관계를 시각화해 주는 학습 도구",
    period: "2026.03 ~ 2026.04 (6주)",
    role: "2인 팀 / 백엔드 · 쿼리 파서 및 시각화 설계",
    tech_tags: ["Python", "Next.js", "TypeScript"],
    description: `## 프로젝트 배경
데이터베이스 수업에서 복잡한 JOIN과 서브쿼리를 직관적으로 이해하기 어려워하는 학생들을 위해 시각적 SQL 학습 도구를 만들었습니다.

## 핵심 구현 내용
- **ERD 관계 그래프**: 테이블 간 외래 키 관계를 인터랙티브 노드로 시각화했습니다.
- **안전한 쿼리 실행 샌드박스**: 읽기 전용 트랜잭션에서만 SQL을 검증해 데이터 변조를 차단했습니다.

## 트러블슈팅 및 성과
교내 데이터베이스 강의 수강생 45명이 시범 사용하여 과제 평균 소요 시간을 30% 단축했습니다.`,
    images: ["/images/projects/sql-lens.svg"],
    github_url: "https://github.com/jinwookkim/sql-lens",
    demo_url: "https://sql-lens.vercel.app",
    is_featured: false,
    sort_order: 3,
    created_at: "2026-04-28T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    title: "LogPulse",
    summary:
      "사이드 프로젝트용 API 응답 지연과 에러 로그를 한눈에 추적하는 경량 대시보드",
    period: "2025.11 ~ 2026.01 (7주)",
    role: "개인 프로젝트 / 기획 · 풀스택 개발",
    tech_tags: ["Python", "Supabase", "Tailwind CSS"],
    description: `## 프로젝트 배경
소규모 사이드 프로젝트에서 무거운 APM 도구 없이도 API 에러율과 p95 지연 시간을 가볍게 모니터링할 수 있는 대시보드를 개발했습니다.

## 핵심 구현 내용
- **경량 수집 SDK**: 3줄의 미들웨어 코드로 응답 시간과 상태 코드를 비동기 전송합니다.
- **에러 스파이크 알림**: 5xx 에러가 급증하면 웹훅으로 즉시 알림을 발송합니다.

## 트러블슈팅 및 성과
로그 대량 유입 시 DB 쓰기 부하를 배치 버퍼링으로 최적화해 응답 지연을 12ms 이하로 유지했습니다.`,
    images: ["/images/projects/logpulse.svg"],
    github_url: "https://github.com/jinwookkim/logpulse",
    demo_url: "https://logpulse.vercel.app",
    is_featured: false,
    sort_order: 4,
    created_at: "2026-01-12T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    title: "ClipNote",
    summary:
      "기술 아티클과 코드 스니펫을 태그로 묶어 빠르게 다시 찾는 개인 북마크 노트",
    period: "2025.07 ~ 2025.09 (6주)",
    role: "개인 프로젝트 / 프론트엔드 · 검색 인덱싱",
    tech_tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    description: `## 프로젝트 배경
브라우저 북마크에 쌓인 수백 개의 기술 문서를 다시 찾기 어려워, 코드 스니펫과 태그를 함께 저장하는 개인 지식 관리 앱을 만들었습니다.

## 핵심 구현 내용
- **즉시 필터링 및 단축키 탐색**: \`Cmd+K\` 팔레트로 0.1초 이내에 저장한 스니펫을 찾을 수 있습니다.
- **마크다운 코드 하이라이팅**: 언어별 문법 강조와 원클릭 복사 기능을 제공합니다.

## 트러블슈팅 및 성과
한글 초성 및 부분 일치 검색 품질을 개선해 개인 데일리 개발 워크플로에서 꾸준히 활용 중입니다.`,
    images: ["/images/projects/clipnote.svg"],
    github_url: "https://github.com/jinwookkim/clipnote",
    demo_url: "https://clipnote.vercel.app",
    is_featured: false,
    sort_order: 5,
    created_at: "2025-09-10T09:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    title: "지하철 지금",
    summary:
      "출퇴근길 자주 타는 역의 실시간 도착 정보와 빠른 환승 칸을 안내하는 웹 앱",
    period: "2025.03 ~ 2025.05 (8주)",
    role: "3인 팀 / 프론트엔드 · 모바일 UX 최적화",
    tech_tags: ["TypeScript", "Python", "Supabase"],
    description: `## 프로젝트 배경
출근길 지하철에서 한 손으로 빠르게 다음 열차 도착 시간과 환승 최단 칸을 확인할 수 있는 초경량 모바일 웹 앱을 제작했습니다.

## 핵심 구현 내용
- **즐겨찾기 역 원탭 조회**: 첫 화면에서 자주 타는 노선의 실시간 도착 카운트다운을 바로 보여줍니다.
- **공공데이터 캐싱 레이어**: API 호출 한도를 절약하기 위해 15초 단위 서버 캐싱을 적용했습니다.

## 트러블슈팅 및 성과
모바일 360px 화면에서 한 손 조작성을 높이기 위해 모든 주요 버튼을 하단 엄지 영역과 44px 이상 크기로 재배치했습니다.`,
    images: ["/images/projects/subway-now.svg"],
    github_url: "https://github.com/jinwookkim/subway-now",
    demo_url: "https://subway-now.vercel.app",
    is_featured: false,
    sort_order: 6,
    created_at: "2025-05-18T09:00:00.000Z",
  },
];

export const DEFAULT_DAILY_STATS: DailyStat[] = [
  { stat_date: "2026-12-03", visit_count: 14, chat_count: 9 },
  { stat_date: "2026-12-02", visit_count: 23, chat_count: 15 },
  { stat_date: "2026-12-01", visit_count: 18, chat_count: 11 },
  { stat_date: "2026-11-30", visit_count: 9, chat_count: 4 },
  { stat_date: "2026-11-29", visit_count: 12, chat_count: 7 },
];
