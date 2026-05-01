# Momentum UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pencil 8화면 디자인을 Next.js 16 App Router + Tailwind v4 + shadcn 위에 구현. Plan 1 백엔드(server actions, Supabase, recommendation engine) 위에 UI를 얹는다.

**Architecture:** Server Components 기본, Client Components는 폼 인터랙션이 있는 곳에만. URL이 quiz 진행 상태를 보존(`/quiz/[stage]/[step]`). 익명 세션은 쿠키 기반(이미 Plan 1에서 구현). 결과는 `session_id` 경로 파라미터로 직접 접근.

**Tech Stack:** Plan 1 모두 + shadcn `sheet` (auth 모달용) + Tailwind v4 momentum 토큰(m- prefix). 추가 라이브러리 도입 X.

---

## Plan-of-Plans Context

| # | 무엇 | 상태 |
|---|---|---|
| Phase 0 | Pencil 디자인 8화면 | ✅ |
| Plan 1 | Foundation (스키마/시드/엔진/액션) | ✅ |
| **Plan 2 (이 문서)** | UI 구현 | ⏳ |
| Plan 3 | Auth 활성화 + 폴리싱 + 2차/3차 결과 흐름 | 보류 |

Plan 2 산출물: `npm run dev`로 실행 시 Pencil 디자인대로 8화면을 실제로 사용할 수 있는 모바일 웹앱.

---

## Pre-requisites

1. Plan 1 완료 — Supabase 스키마 + 시드 + server actions ✅
2. `.env.local` (선택, 런타임 검증용): `.env.local.example` 형식대로
3. Pencil 디자인 8화면 — `untitled.pen` ✅ + screen-*.png export

---

## File Structure

**기존 (수정만):**
- `src/app/page.tsx` — 랜딩 placeholder를 실제 디자인으로 교체

**생성 (components/):**
- `src/components/ui/sheet.tsx` — shadcn Sheet (auth 모달)
- `src/components/momentum/status-bar.tsx`
- `src/components/momentum/app-header.tsx` (variants)
- `src/components/momentum/color-block.tsx`
- `src/components/momentum/option-pill.tsx`
- `src/components/momentum/job-card.tsx`
- `src/components/momentum/profile-chip.tsx`
- `src/components/momentum/save-banner.tsx`
- `src/components/momentum/auth-sheet.tsx` (Client Component)

**생성 (app/ — routes):**
- `src/app/quiz/persona/page.tsx`
- `src/app/quiz/[stage]/[step]/page.tsx`
- `src/app/quiz/[stage]/[step]/answer-pills.tsx` (Client)
- `src/app/result/[sessionId]/page.tsx`
- `src/app/result/[sessionId]/job/[jobSlug]/page.tsx`
- `src/app/me/page.tsx`

**제거:**
- `src/app/_debug/page.tsx` (Plan 1 임시 검증 페이지) — 마지막 단계

---

## Tasks

### Phase A — shadcn Sheet 추가

- [ ] **Task 1: shadcn sheet 컴포넌트 추가**

```bash
cd day2/momentum && npx shadcn@latest add sheet
```

Verify: `src/components/ui/sheet.tsx` 생성됨, 빌드 성공.

---

### Phase B — Shared Primitives

각 primitive는 props-driven, 디자인 시스템 토큰만 사용. 클라이언트 인터랙션 없는 것은 Server Component.

- [ ] **Task 2: StatusBar** — `src/components/momentum/status-bar.tsx`. Props: `tone?: "light" | "dark"`. 62h 가짜 status bar (시간 텍스트만).
- [ ] **Task 3: AppHeader** — props로 `left`, `right` slot + 변형 (back arrow / brand / counter). 56h 헤더 행.
- [ ] **Task 4: ColorBlock** — full-bleed 컬러블록 wrapper. `tone: "lime"|"lilac"|...|"navy"|"pink"|"cream"|"mint"|"coral"` prop으로 fill 결정.
- [ ] **Task 5: OptionPill** — `selected?: boolean`. 선택/비선택 시각 분기.
- [ ] **Task 6: JobCard** — `variant: "compact" | "row"`. Result 페이지 카드 + MyPage 행 스타일 둘 다 커버. `category`로 컬러블록 색 매핑.
- [ ] **Task 7: ProfileChip** — outline pill, 작은 칩.
- [ ] **Task 8: SaveBanner** — 하단 sticky 띠 (auth 미연결 상태에서 모달 트리거만 noop). `onClick` prop.

---

### Phase C — Onboarding

- [ ] **Task 9: Landing 페이지** — `src/app/page.tsx` 교체. Pencil Screen 1 충실 구현. 모노 eyebrow + 디스플레이 헤드라인 + 라임 CTA 블록. CTA가 `/quiz/persona`로 링크.
- [ ] **Task 10: Persona pick 페이지** — `src/app/quiz/persona/page.tsx`. 3개 카드 (lime/lilac/cream). 카드 탭 시 server action `createSession(persona)` 호출 → `/quiz/1/1`로 redirect.

---

### Phase D — Survey

- [ ] **Task 11: Survey card 라우트** — `src/app/quiz/[stage]/[step]/page.tsx`. 다음 로직:
  - `stage` (1|2|3) + `step` (1..N) 파라미터 검증
  - `getQuestionsByStage(stage)`로 해당 stage 질문 배열 → `[step-1]`로 현재 질문 추출
  - 진행도 = (누적 답변수 / 전체 stage 1+2+3 질문 수) — 단순화: stage 1만 진행 시 stage1 비율
  - 페르소나는 세션에서 가져오기 (서버에서 session_id를 cookie로 보존하거나 URL search param `?s=<sessionId>`로 전달)
  - 옵션을 client component `<AnswerPills>`로 렌더 → 클릭 시 `submitAnswers` server action → 다음 step (또는 결과)로 navigate

  **상태 관리 결정**: session_id를 쿠키 `momentum_active_session`에 저장해 모든 quiz 라우트에서 조회. createSession에서 set, 결과 진입 시점에 clear.

- [ ] **Task 12: Stage 1 → 결과 흐름** — Stage 1의 마지막 질문 답변 시 `generateResult(session_id, 1)` 호출 → `/result/[sessionId]`로 redirect.

---

### Phase E — Result

- [ ] **Task 13: Result 페이지** — `src/app/result/[sessionId]/page.tsx`. 다음 로직:
  - `sessionId`로 result row 가져오기 (가장 최근 stage)
  - stage에 맞춰 타이틀/에이브로/secondary CTA 분기 (1차 = "FIRST PASS", 3차 = "REFINED · 3 OF 3")
  - JobCard 3개 렌더 (recommendations[0..2])
  - stage < 3이면 secondary CTA "+ 가치관 5문항 더" → `/quiz/2/1`
  - stage === 3이면 ProfileChip 행 + secondary CTA 없음
  - 하단 SaveBanner (모달 트리거)

- [ ] **Task 14: Job detail 페이지** — `src/app/result/[sessionId]/job/[jobSlug]/page.tsx`. 다음 로직:
  - `jobSlug`로 JOBS lookup → 직업 데이터
  - sessionId로 result lookup → 해당 직업의 reasoning_ko 추출
  - Pencil Screen 8 충실 구현: 풀블리드 hero + WHY THIS FITS + NEXT STEPS + RELATED chips

---

### Phase F — Auth + MyPage

- [ ] **Task 15: Auth Sheet** — `src/components/momentum/auth-sheet.tsx`. Client Component. shadcn Sheet 위에 Pencil Screen 6 디자인. 실제 가입은 Plan 3에서 — 이 단계에서는 UI만 작동, "이메일로 계속하기" 클릭 시 alert 또는 console.log.
  - SaveBanner의 onClick에서 sheet open

- [ ] **Task 16: MyPage** — `src/app/me/page.tsx`. Plan 3 Auth 미연결 상태이므로 Server Component에서 mock data로 렌더 (mypage-mock 데이터 객체). 실 user 연동은 Plan 3에서.

---

### 마무리

- [ ] **Task 17: `/_debug` 페이지 삭제 + tsc check + commit**

```bash
rm -rf day2/momentum/src/app/_debug
cd day2/momentum && npx tsc --noEmit
```

---

## Self-Review

- **Spec coverage**: 8 Pencil 화면 ↔ Tasks 9-16 매핑 (Landing / Persona / Survey / 1차결과 / 3차결과(같은 라우트) / Auth(component) / MyPage / Detail).
- **Type consistency**: JobCategory enum, Persona enum, Question/Answer 모두 Plan 1 zod 스키마에서 import. Recommendation 타입은 result row의 jsonb를 zod parse해서 사용.
- **Scope**: 단일 Plan 1과 비슷한 사이즈 (16 tasks). 분할 불필요.

---

## 알려진 후속 작업 (Plan 3)

- Supabase Auth 활성화 (이메일 + Google OAuth)
- attachToUser 실제 호출
- MyPage 실 데이터 (현재는 mock)
- 2차/3차 흐름 정밀화 (가치관·성향 라우팅)
- 폴리싱 (loading 상태, 에러 처리, 빈 상태)
- 직업 카탈로그 ~38개 보강
