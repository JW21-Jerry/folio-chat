# Folio Chat

채용 담당자가 AI 챗봇에게 물어보면서 개발자의 프로젝트를 빠르게 파악할 수 있는 대화형 포트폴리오 웹 서비스입니다.

## 기술 스택
- **프론트엔드 / 서버**: Next.js (App Router), TypeScript, Tailwind CSS
- **DB / 인증 / 스토리지**: Supabase (PostgreSQL, Auth, Storage)
- **AI**: Google Gemini API (`gemini-3.5-flash-lite`, 서버 Route Handler에서만 호출)
- **배포**: Vercel (Hobby 무료 티어)

## 주요 기능
- **F1 프로젝트 목록/상세**: 대표 프로젝트(`is_featured`) 우선 + `sort_order` 순 정렬, 상세 페이지 멀티 스크린샷 캐러셀·마크다운 본문·GitHub/배포 링크
- **F2 AI 포트폴리오 챗봇**: DB 기반 1인칭 존댓말 답변(5문장 이내), 최근 대화 6개 전달, IP당 분당 10회 제한, 300자 제한, 범위 외 질문(`OUT_OF_SCOPE`) 및 역할 변경 요청 차단 + 추천 질문 재표시, 모바일 전체화면 오버레이
- **F3 관리자 페이지 + 3중 접근 제어**: `/login` (이메일 매직링크) → `ADMIN_EMAIL` 일치 시에만 `/admin` 접근 허용 (Next.js Middleware + `/api/admin/**` + Supabase RLS 3중 차단), 프로젝트/프로필 관리 및 `project-images` 버킷 2MB 이하 이미지 업로드
- **F4 자기소개/기술 스택**: 메인 상단 이름, 한 줄 소개, 기술 스택 태그, 이메일/GitHub 링크, 자기소개
- **F5 기술 태그 필터**: 메인 상단 기술 태그 필터 및 `전체` 초기화
- **F6 방문자 수 통계**: 관리자 대시보드에서 일별 방문자 수·챗봇 질문 수 집계 (질문 내용은 DB에 저장하지 않음)

## 로컬 실행 및 설정 방법

1. **환경변수 파일 생성**
   `.env.example`을 복사해 `.env.local`을 만들고 값을 채웁니다.
   > 주의: `GEMINI_API_KEY`, `ADMIN_EMAIL`은 **절대 `NEXT_PUBLIC_` 접두어를 붙이지 마세요.**

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   GEMINI_API_KEY=your-gemini-api-key
   ADMIN_EMAIL=your-admin-email@example.com
   ```

2. **Supabase DB 및 Storage 초기화**
   - Supabase 대시보드 → SQL Editor에서 `supabase/schema.sql`을 엽니다.
   - 파일 내 `'admin@example.com'`을 본인의 `ADMIN_EMAIL`로 바꾼 뒤 실행합니다.
   - Supabase Authentication → URL Configuration → Redirect URLs에 `http://localhost:3000/auth/callback` 및 배포 도메인 `https://<your-domain>/auth/callback`을 등록합니다.

3. **개발 서버 실행**
   ```bash
   npm install
   npm run dev
   ```
   브라우저에서 `http://localhost:3000`에 접속합니다. (관리자 페이지는 `/admin` 직접 입력으로 접근)

## Vercel 배포
1. GitHub 저장소를 Vercel에 연결합니다.
2. Project Settings → Environment Variables에 `.env.example`의 4개 환경변수를 등록합니다.
3. Deploy를 실행합니다.
