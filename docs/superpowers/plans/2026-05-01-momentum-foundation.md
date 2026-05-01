# Momentum Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 첫 결과를 만들어내는 데 필요한 모든 비-UI 기반(데이터 토큰·Supabase 스키마·시드·LLM 래퍼·점수 계산·익명 세션·server actions)을 구축한다. UI 화면은 별도 Plan 2에서 다룬다.

**Architecture:** Next.js 16 App Router + Server Actions로 데이터 흐름을 구성. Supabase가 인증·DB, OpenRouter가 LLM. 추천은 deterministic scoring(`job × tag` 가중치 행렬)으로 top-N을 뽑고, OpenRouter LLM이 매칭 이유 카피만 생성. 익명 세션은 쿠키 기반 토큰으로 추적, 가입 시 user_id로 이관.

**Tech Stack:** Next.js 16.2.4, React 19, TypeScript 5, Tailwind v4, shadcn (`base-nova`), Supabase (`@supabase/supabase-js` + `@supabase/ssr`), OpenRouter (Claude Haiku 4.5), zod.

---

## Plan-of-Plans Context

이 문서는 momentum의 첫 번째 코드 plan이다.

| # | 무엇 | 의존성 | 산출물 |
|---|---|---|---|
| Phase 0 | Pencil 8화면 디자인 | spec 승인 (✅) | 사용자 승인된 .pen 디자인 |
| **Plan 1 (이 문서)** | Foundation: tokens·schema·seed·engine | spec 승인 (✅) | UI 없는 검증 가능한 백엔드 |
| Plan 2 | UI 8화면 구현 | Phase 0 + Plan 1 | 동작하는 모바일 웹앱 |
| Plan 3 | 폴리싱 + 2차/3차 결과 흐름 | Plan 2 | MVP 완료 |

Plan 1과 Phase 0는 **병렬 진행 가능**하다. Plan 1은 Pencil 디자인 결과에 의존하지 않는다.

---

## Pre-requisites (작업 시작 전)

1. **Supabase 프로젝트 생성** — Supabase 대시보드에서 새 프로젝트 생성. Project URL과 anon key, service_role key 확보.
2. **OpenRouter API 키** — openrouter.ai에서 키 생성.
3. **`.env.local` 작성** — Task 7에서 사용. 키 4개:
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   OPENROUTER_API_KEY=
   ```
4. **Next.js 16 문서 우선 확인 원칙** — 새로 작성하는 server action·layout·route handler·cookies 사용 코드는 `node_modules/next/dist/docs/` 의 해당 파일을 먼저 확인할 것. 본 plan은 이미 다음을 반영:
   - `cookies()`는 async (await cookies())
   - `cookies().set()`/`.delete()`는 Server Function이나 Route Handler에서만 가능
   - `'use server'` directive 파일 단위 또는 함수 단위로 표시

5. **작업 위치** — 모든 작업은 `day2/momentum/` 내부에서 수행. 명시된 파일 경로는 모두 이 루트 기준.

---

## File Structure

이 plan에서 생성/수정되는 파일과 책임:

**수정:**
- `src/app/globals.css` — DESIGN.md 디자인 토큰 추가
- `src/app/layout.tsx` — 한국어 lang, 메타데이터, body 클래스
- `src/app/page.tsx` — boilerplate 제거하고 placeholder
- `package.json` — 새 의존성

**생성 (lib/):**
- `src/lib/supabase/server.ts` — Server Component·Server Function용 Supabase 클라이언트
- `src/lib/supabase/browser.ts` — Client Component용 Supabase 클라이언트
- `src/lib/supabase/types.ts` — DB row 타입 (수기 작성, MCP `generate_typescript_types` 산출물과 동기화 가능)
- `src/lib/schemas/persona.ts` — `Persona` enum + zod
- `src/lib/schemas/question.ts` — `Question`, `Answer` zod 스키마
- `src/lib/schemas/job.ts` — `Job`, `JobCategory` zod 스키마
- `src/lib/schemas/result.ts` — `Recommendation`, `LLMExplanation` zod 스키마
- `src/lib/recommend/score.ts` — 순수 함수: 답변 → top-N job
- `src/lib/recommend/explain.ts` — 프롬프트 빌더 + LLM 호출 + 응답 파싱
- `src/lib/llm/openrouter.ts` — OpenRouter HTTP 호출 래퍼
- `src/lib/session/anon.ts` — 익명 토큰 쿠키 helper

**생성 (data/):**
- `src/data/questions.ts` — 약 25문항 × 3 페르소나 표현
- `src/data/jobs.ts` — 40~60개 직업 시드

**생성 (app/actions/):**
- `src/app/actions/session.ts` — `'use server'` 모음: createSession, submitAnswers, generateResult, attachToUser

**생성 (scripts/):**
- `scripts/seed-jobs.ts` — `src/data/jobs.ts`를 Supabase에 적재

**생성 (debug):**
- `src/app/_debug/page.tsx` — 임시 검증 페이지 (Plan 2에서 삭제)

**Supabase 마이그레이션 (MCP `apply_migration`):**
- `momentum_initial_schema` — profile, quiz_session, quiz_answer, job, result + RLS

---

## Task 1: Initial baseline commit

**Files:**
- 작업: 현재 momentum scaffold 전체 + 작성된 spec을 첫 커밋으로 기록

부모 git repo는 `vibe-coding-project/`이고 commit이 0개인 상태. momentum 디렉터리는 untracked. 이 plan의 출발점을 명확히 하기 위해 baseline을 만든다.

- [ ] **Step 1: 현재 staging 상태 확인**

Run:
```bash
cd day2/momentum && git status
```

Expected: 부모 repo 루트에서 `day1/.gitkeep`이 staged, `day2/momentum/`이 untracked로 표시됨.

- [ ] **Step 2: momentum 전체 + spec stage**

Run (부모 repo 루트인 `vibe-coding-project/`에서):
```bash
git add day2/momentum
```

`.gitignore`는 이미 momentum 안에 있으니 `node_modules`·`.next`는 자동 제외된다. 확인:
```bash
git status
```

Expected: `day2/momentum/`의 소스 파일과 `docs/superpowers/specs/2026-05-01-momentum-design.md`가 staged.

- [ ] **Step 3: 첫 commit**

Run:
```bash
git commit -m "chore(momentum): initial scaffold + design spec"
```

Expected: commit hash 출력.

- [ ] **Step 4: 검증**

Run:
```bash
git log --oneline
```

Expected: 1개의 commit 표시.

---

## Task 2: Wire DESIGN.md tokens into globals.css

**Files:**
- Modify: `src/app/globals.css`

DESIGN.md의 컬러블록·타이포·radius·spacing 토큰을 Tailwind v4의 `@theme inline` 블록과 `:root` CSS 변수로 추가. shadcn이 이미 정의한 토큰은 보존하고, momentum 전용 토큰을 **추가**한다.

- [ ] **Step 1: globals.css 끝부분에 momentum 토큰 추가**

`src/app/globals.css`의 `:root { ... }` 블록 끝에 다음 변수를 **추가**(기존 변수 유지):

```css
:root {
  /* ...기존 shadcn 토큰 유지... */

  /* Momentum: DESIGN.md color blocks */
  --m-block-lime: #dceeb1;
  --m-block-lilac: #c5b0f4;
  --m-block-cream: #f4ecd6;
  --m-block-pink: #efd4d4;
  --m-block-mint: #c8e6cd;
  --m-block-coral: #f3c9b6;
  --m-block-navy: #1f1d3d;
  --m-accent-magenta: #ff3d8b;

  /* Momentum: editorial chrome */
  --m-ink: #000000;
  --m-canvas: #ffffff;
  --m-inverse-canvas: #000000;
  --m-inverse-ink: #ffffff;
  --m-hairline: #e6e6e6;
  --m-hairline-soft: #f1f1f1;
  --m-surface-soft: #f7f7f5;
}
```

`@theme inline { ... }` 블록 안에 다음을 **추가**:

```css
@theme inline {
  /* ...기존 shadcn 항목 유지... */

  /* Momentum: expose blocks as Tailwind utilities */
  --color-m-block-lime: var(--m-block-lime);
  --color-m-block-lilac: var(--m-block-lilac);
  --color-m-block-cream: var(--m-block-cream);
  --color-m-block-pink: var(--m-block-pink);
  --color-m-block-mint: var(--m-block-mint);
  --color-m-block-coral: var(--m-block-coral);
  --color-m-block-navy: var(--m-block-navy);
  --color-m-accent-magenta: var(--m-accent-magenta);

  --color-m-ink: var(--m-ink);
  --color-m-canvas: var(--m-canvas);
  --color-m-hairline: var(--m-hairline);
  --color-m-surface-soft: var(--m-surface-soft);

  /* Momentum: type roles (sizes only — DESIGN.md uses Geist as substitute) */
  --text-m-display-xl: 86px;
  --text-m-display-lg: 64px;
  --text-m-headline: 26px;
  --text-m-card-title: 24px;
  --text-m-body-lg: 20px;
  --text-m-body: 18px;
  --text-m-body-sm: 16px;
  --text-m-eyebrow: 18px;
  --text-m-caption: 12px;

  /* Momentum: shape */
  --radius-m-pill: 50px;
  --radius-m-lg: 24px;
  --radius-m-xl: 32px;
}
```

> Note: `--m-*` prefix를 쓰는 이유 — shadcn의 `--background`, `--foreground` 등과 의도적으로 분리해 컴포넌트 단위로 어떤 시스템을 따를지 명확히 하기 위함. shadcn 컴포넌트는 기본 토큰을, momentum 전용 컴포넌트는 `m-` 토큰을 쓴다.

- [ ] **Step 2: 빌드 검증**

Run:
```bash
npm run build
```

Expected: 빌드 성공. CSS 토큰은 빌드 단계에서 실패해도 silent하지만, build가 통과하면 적어도 syntax는 OK.

- [ ] **Step 3: 시각 검증 (간단)**

`src/app/page.tsx`에 임시로 다음을 잠깐 넣어보고 `npm run dev` → 색상이 보이는지 확인:
```tsx
<div className="bg-m-block-lime p-12 text-m-ink rounded-m-lg">test lime block</div>
```

확인 후 임시 코드는 되돌린다(아래 Task 4에서 page.tsx를 통째로 교체).

- [ ] **Step 4: Commit**

```bash
git add day2/momentum/src/app/globals.css
git commit -m "feat(momentum): add DESIGN.md tokens to globals.css"
```

---

## Task 3: Update layout.tsx for Korean and metadata

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: layout.tsx 교체**

전체 파일을 다음으로 대체:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Momentum — 취향에 맞는 직업 찾기",
  description:
    "1~2분만에 당신과 잘 맞을 수 있는 직업을 찾아보세요. 흥미·환경·가치관·성향 기반 추천.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-m-canvas text-m-ink">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: dev 서버에서 확인**

Run:
```bash
cd day2/momentum && npm run dev
```

브라우저에서 `http://localhost:3000` 열어서:
- 페이지 제목이 "Momentum — 취향에 맞는 직업 찾기"인지
- HTML lang이 ko인지 (DevTools → Elements)
- body 배경이 흰색(`--m-canvas`)인지

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/app/layout.tsx
git commit -m "feat(momentum): set Korean lang + metadata in root layout"
```

---

## Task 4: Replace boilerplate page.tsx with placeholder

**Files:**
- Modify: `src/app/page.tsx`

랜딩 페이지의 진짜 디자인은 Plan 2에서 Pencil 산출물 기반으로 만들어진다. 지금은 boilerplate만 제거하고 placeholder.

- [ ] **Step 1: page.tsx 교체**

전체 파일을 다음으로 대체:

```tsx
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="max-w-md text-center">
        <p className="text-m-eyebrow uppercase tracking-[0.6px] text-m-ink/60">
          Momentum
        </p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.1] tracking-[-0.6px]">
          취향에 맞는 직업 찾기
        </h1>
        <p className="mt-4 text-m-body text-m-ink/70">
          준비 중입니다. 곧 만나요.
        </p>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: 시각 확인**

Run dev server, `http://localhost:3000` 확인. 흰 배경에 검은 텍스트의 placeholder가 표시되어야 함.

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/app/page.tsx
git commit -m "feat(momentum): replace boilerplate landing with placeholder"
```

---

## Task 5: Install dependencies

**Files:**
- Modify: `package.json`, `package-lock.json`

- [ ] **Step 1: 의존성 설치**

Run (in `day2/momentum/`):
```bash
npm install zod @supabase/supabase-js @supabase/ssr
```

Expected: 설치 성공. `package.json`의 `dependencies`에 3개 항목이 추가됨.

- [ ] **Step 2: 버전 확인**

```bash
cat package.json | grep -E "(zod|supabase)"
```

Expected: `zod`, `@supabase/supabase-js`, `@supabase/ssr` 항목 존재. zod는 v4 계열을 받게 됨(import 경로 `'zod'` 사용).

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/package.json day2/momentum/package-lock.json
git commit -m "chore(momentum): add zod + supabase dependencies"
```

---

## Task 6: Define core zod schemas

**Files:**
- Create: `src/lib/schemas/persona.ts`
- Create: `src/lib/schemas/question.ts`
- Create: `src/lib/schemas/job.ts`
- Create: `src/lib/schemas/result.ts`

이 파일들은 데이터 시드·Supabase row·LLM 응답에서 모두 재사용된다.

- [ ] **Step 1: persona.ts 작성**

```ts
// src/lib/schemas/persona.ts
import { z } from "zod";

export const PersonaSchema = z.enum(["A", "B", "C"]);
export type Persona = z.infer<typeof PersonaSchema>;

export const PERSONA_LABEL: Record<Persona, string> = {
  A: "진로 탐색 중인 20대",
  B: "1~5년차 직장인의 커리어 전환",
  C: "자기이해 중심의 모든 성인",
};

export const PERSONA_TONE: Record<Persona, "casual" | "direct" | "editorial"> = {
  A: "casual",
  B: "direct",
  C: "editorial",
};
```

- [ ] **Step 2: question.ts 작성**

```ts
// src/lib/schemas/question.ts
import { z } from "zod";
import { PersonaSchema } from "./persona";

export const AxisSchema = z.enum(["interest", "environment", "values", "personality"]);
export type Axis = z.infer<typeof AxisSchema>;

export const QuestionStageSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type QuestionStage = z.infer<typeof QuestionStageSchema>;

export const AnswerOptionSchema = z.object({
  id: z.string(), // e.g. "agree", "neutral", "disagree" or option key
  label_ko: z.string(),
  tags: z.record(z.string(), z.number()), // tag -> weight contribution
});
export type AnswerOption = z.infer<typeof AnswerOptionSchema>;

export const QuestionSchema = z.object({
  id: z.string(),
  axis: AxisSchema,
  stage: QuestionStageSchema,
  // 페르소나별로 표현이 다름. 키를 빠뜨리지 않도록 모두 강제.
  prompt_ko: z.object({
    A: z.string(),
    B: z.string(),
    C: z.string(),
  }),
  options: z.array(AnswerOptionSchema).min(2),
});
export type Question = z.infer<typeof QuestionSchema>;

export const AnswerSchema = z.object({
  question_id: z.string(),
  option_id: z.string(),
});
export type Answer = z.infer<typeof AnswerSchema>;
```

- [ ] **Step 3: job.ts 작성**

```ts
// src/lib/schemas/job.ts
import { z } from "zod";

export const JobCategorySchema = z.enum([
  "design",
  "engineering",
  "data",
  "business",
  "content",
  "operations",
  "research",
  "education",
  "service",
  "creative",
]);
export type JobCategory = z.infer<typeof JobCategorySchema>;

export const JobSchema = z.object({
  slug: z.string(), // unique key, e.g. "product-designer"
  name_ko: z.string(),
  category: JobCategorySchema,
  summary_ko: z.string(),
  next_steps_ko: z.string(),
  // tag -> weight. 음수 가중치 허용(역방향).
  score_weights: z.record(z.string(), z.number()),
});
export type Job = z.infer<typeof JobSchema>;
```

- [ ] **Step 4: result.ts 작성**

```ts
// src/lib/schemas/result.ts
import { z } from "zod";
import { JobCategorySchema } from "./job";

export const RecommendationSchema = z.object({
  job_slug: z.string(),
  job_name_ko: z.string(),
  job_category: JobCategorySchema,
  score: z.number(),
  reasoning_ko: z.string(),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;

// LLM이 반환해야 하는 형태. 직업 slug 별로 reasoning 카피만.
export const LLMExplanationItemSchema = z.object({
  job_slug: z.string(),
  reasoning_ko: z.string().min(20).max(400),
});
export const LLMExplanationResponseSchema = z.object({
  explanations: z.array(LLMExplanationItemSchema),
});
export type LLMExplanationResponse = z.infer<typeof LLMExplanationResponseSchema>;
```

- [ ] **Step 5: 컴파일 확인**

```bash
cd day2/momentum && npx tsc --noEmit
```

Expected: 에러 없음.

- [ ] **Step 6: Commit**

```bash
git add day2/momentum/src/lib/schemas
git commit -m "feat(momentum): define persona/question/job/result zod schemas"
```

---

## Task 7: Configure env + Supabase clients

**Files:**
- Create: `.env.local.example`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/browser.ts`
- Create: `src/lib/supabase/types.ts`

> 사전 조건: `.env.local`에 4개 키가 채워져 있어야 다음 단계가 동작. Pre-requisites 1·2 참고.

- [ ] **Step 1: .env.local.example 작성**

```bash
# day2/momentum/.env.local.example
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENROUTER_API_KEY=
```

- [ ] **Step 2: types.ts 작성 (수기 stub)**

DB 스키마는 Task 8에서 만든다. 그 직후 `mcp__supabase__generate_typescript_types`로 자동 생성한 결과로 이 파일을 덮어쓰면 된다. 우선은 TypeScript 컴파일을 통과시키기 위한 stub.

```ts
// src/lib/supabase/types.ts
// Stub. Task 8 후 mcp__supabase__generate_typescript_types로 교체.
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
```

- [ ] **Step 3: server.ts 작성**

`@supabase/ssr`의 `createServerClient`는 cookies adapter를 받는다. Next.js 16의 `cookies()`는 async.

```ts
// src/lib/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./types";

export async function getSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Server Component 렌더 중에는 set 호출이 무시될 수 있다(쿠키는
          // Server Function 또는 Route Handler에서 설정). 이 try/catch는
          // SSR layout/page에서 호출됐을 때 silent하게 넘어가게 함.
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            /* called from a Server Component during render — ignore */
          }
        },
      },
    },
  );
}
```

- [ ] **Step 4: browser.ts 작성**

```ts
// src/lib/supabase/browser.ts
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

export function getSupabaseBrowserClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

- [ ] **Step 5: 컴파일 확인**

```bash
cd day2/momentum && npx tsc --noEmit
```

Expected: 에러 없음.

- [ ] **Step 6: Commit**

```bash
git add day2/momentum/.env.local.example day2/momentum/src/lib/supabase
git commit -m "feat(momentum): add Supabase server/browser clients + env example"
```

---

## Task 8: Create Supabase schema via MCP migration

**Files:**
- Supabase migration via `mcp__supabase__apply_migration`
- Modify: `src/lib/supabase/types.ts` (regenerate)

> Supabase MCP 도구를 사용한다. 도구 호출 형태이므로 git에 직접 들어가지 않지만, 마이그레이션 SQL은 `supabase/migrations/`에 함께 보관(원본 추적 목적).

- [ ] **Step 1: Supabase 프로젝트 ID 확인**

MCP 도구로 Supabase 프로젝트 목록을 조회해서 사용할 project_id를 파악. (사용자에게 프로젝트가 1개라면 자동, 여러 개면 어떤 것을 쓸지 확인.)

- [ ] **Step 2: 마이그레이션 SQL 작성**

`day2/momentum/supabase/migrations/20260501_initial.sql`:

```sql
-- profile: user_id is foreign key to auth.users
create table public.profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  persona text not null check (persona in ('A','B','C')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- quiz_session: anonymous OR authenticated
create table public.quiz_session (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  anon_token text,
  persona text not null check (persona in ('A','B','C')),
  created_at timestamptz not null default now(),
  -- exactly one of user_id or anon_token must be set
  constraint session_owner_xor check (
    (user_id is not null and anon_token is null) or
    (user_id is null and anon_token is not null)
  )
);
create index quiz_session_user_id_idx on public.quiz_session(user_id);
create index quiz_session_anon_token_idx on public.quiz_session(anon_token);

create table public.quiz_answer (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_session(id) on delete cascade,
  question_id text not null,
  option_id text not null,
  stage smallint not null check (stage in (1,2,3)),
  created_at timestamptz not null default now()
);
create index quiz_answer_session_id_idx on public.quiz_answer(session_id);

-- job catalog (seed data)
create table public.job (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ko text not null,
  category text not null,
  summary_ko text not null,
  next_steps_ko text not null,
  score_weights jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- result snapshot per stage
create table public.result (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_session(id) on delete cascade,
  stage smallint not null check (stage in (1,2,3)),
  recommendations jsonb not null,
  created_at timestamptz not null default now()
);
create index result_session_id_idx on public.result(session_id);

-- RLS
alter table public.profile enable row level security;
alter table public.quiz_session enable row level security;
alter table public.quiz_answer enable row level security;
alter table public.job enable row level security;
alter table public.result enable row level security;

-- profile: 본인만 read/write
create policy profile_self_read on public.profile
  for select using (auth.uid() = user_id);
create policy profile_self_write on public.profile
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- job: 모두 read 허용 (시드 데이터, 공개)
create policy job_public_read on public.job
  for select using (true);

-- quiz_session: 익명 토큰 또는 본인 user_id로 select/insert/update 허용
-- (anon_token 매칭은 server-side에서 처리. RLS는 user_id 기반만 강제.)
create policy quiz_session_self on public.quiz_session
  for all using (
    auth.uid() = user_id
  ) with check (
    auth.uid() = user_id or user_id is null
  );

-- quiz_answer: 세션 소유자만
create policy quiz_answer_self on public.quiz_answer
  for all using (
    exists (
      select 1 from public.quiz_session s
      where s.id = quiz_answer.session_id
        and (s.user_id = auth.uid())
    )
  ) with check (
    exists (
      select 1 from public.quiz_session s
      where s.id = quiz_answer.session_id
        and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

-- result: 세션 소유자만
create policy result_self on public.result
  for all using (
    exists (
      select 1 from public.quiz_session s
      where s.id = result.session_id
        and (s.user_id = auth.uid())
    )
  ) with check (
    exists (
      select 1 from public.quiz_session s
      where s.id = result.session_id
        and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

-- 익명 세션·답변·결과는 RLS가 막으므로 server actions에서 service_role
-- key를 사용한 별도 admin 클라이언트로 처리하거나, anon_token을 검증하는
-- security definer 함수로 우회한다. MVP에서는 server action 안에서
-- service_role 클라이언트를 만들어 anon_token 매칭을 직접 검증.
```

- [ ] **Step 3: MCP로 마이그레이션 적용**

`mcp__supabase__apply_migration` 호출:
- `name: "momentum_initial"` 
- `query`: 위 SQL 전체

성공 응답 받으면 다음 단계로.

- [ ] **Step 4: 테이블 생성 확인**

`mcp__supabase__list_tables` 호출, schema=`public` 필터. `profile`, `quiz_session`, `quiz_answer`, `job`, `result` 5개 테이블이 보여야 함.

- [ ] **Step 5: TypeScript 타입 재생성**

`mcp__supabase__generate_typescript_types` 호출 → 결과를 `src/lib/supabase/types.ts`에 덮어쓰기.

```bash
# 결과를 편집기로 받아 types.ts 위에 덮어쓴다 (수기로 ToolResult를 옮기는 단계)
```

이후 컴파일 확인:
```bash
cd day2/momentum && npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add day2/momentum/supabase day2/momentum/src/lib/supabase/types.ts
git commit -m "feat(momentum): supabase schema (profile/session/answer/job/result) + RLS"
```

---

## Task 9: Define question pool

**Files:**
- Create: `src/data/questions.ts`

총 약 25문항. 1차(필수): 흥미 5 + 환경 5 = 10문항. 2차(선택): 가치관 6. 3차(선택): 성향 6.

각 질문은 페르소나 A/B/C 별 표현이 다르고, 옵션은 보통 4지선다(공감-비공감 또는 선호-비선호 스펙트럼). 옵션마다 태그 가중치 부여.

> **태그 사전**: 약 25개 태그를 사용. 태그 이름은 `kebab-case` 영문. 직업 시드(Task 10)와 정확히 동일한 키 사용.
>
> 1차 태그(흥미·환경): `loves-systems`, `loves-people`, `loves-craft`, `loves-numbers`, `loves-words`, `loves-visuals`, `solo-work`, `team-work`, `office`, `remote-friendly`, `startup-fit`, `corp-fit`, `fast-change`, `stable-routine`
>
> 2차 태그(가치관): `wants-stability`, `wants-impact`, `wants-money`, `wants-meaning`, `wants-balance`
>
> 3차 태그(성향): `planner`, `improviser`, `detail-oriented`, `big-picture`, `introvert`, `extrovert`

- [ ] **Step 1: 데이터 파일 작성**

```ts
// src/data/questions.ts
import type { Question } from "@/lib/schemas/question";
import { QuestionSchema } from "@/lib/schemas/question";
import { z } from "zod";

// ============= 1차: 흥미 (interest) =============
const stage1Interest: Question[] = [
  {
    id: "i-systems",
    axis: "interest",
    stage: 1,
    prompt_ko: {
      A: "복잡한 걸 정리해서 굴러가게 만드는 게 재밌어요.",
      B: "복잡한 시스템을 단순화하고 흐름을 설계하는 일에 끌립니다.",
      C: "체계와 구조를 다루는 작업에서 만족감을 느낀다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-systems": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-systems": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-systems": -1 } },
    ],
  },
  {
    id: "i-people",
    axis: "interest",
    stage: 1,
    prompt_ko: {
      A: "사람들 만나고 이야기하는 게 에너지가 돼요.",
      B: "사람을 통해 일이 풀릴 때 보람을 느낍니다.",
      C: "타인과의 상호작용이 일의 핵심 동기로 작동한다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-people": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-people": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-people": -1 } },
    ],
  },
  {
    id: "i-craft",
    axis: "interest",
    stage: 1,
    prompt_ko: {
      A: "내 손으로 뭔가를 깎아 만드는 게 좋아요.",
      B: "직접 만들고 다듬는 작업에 시간을 쓰고 싶습니다.",
      C: "장인적 완성도에 끌린다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-craft": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-craft": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-craft": -1 } },
    ],
  },
  {
    id: "i-numbers",
    axis: "interest",
    stage: 1,
    prompt_ko: {
      A: "숫자랑 데이터 들여다보는 게 재미있어요.",
      B: "데이터에서 패턴을 찾는 작업이 잘 맞습니다.",
      C: "정량 분석과 데이터 해석에 관심이 깊다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-numbers": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-numbers": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-numbers": -1 } },
    ],
  },
  {
    id: "i-words",
    axis: "interest",
    stage: 1,
    prompt_ko: {
      A: "글 쓰는 게 어렵지 않고 오히려 정리되는 느낌이에요.",
      B: "문서·보고서·기획안을 쓰는 일이 부담이 적습니다.",
      C: "글쓰기를 사고의 도구로 자주 쓴다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-words": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-words": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-words": -1 } },
    ],
  },
];

// ============= 1차: 환경 (environment) =============
const stage1Environment: Question[] = [
  {
    id: "e-team-vs-solo",
    axis: "environment",
    stage: 1,
    prompt_ko: {
      A: "팀이랑 같이 머리 굴리는 게 더 좋아요.",
      B: "팀 협업 중심 환경이 잘 맞습니다.",
      C: "협업 중심 업무 환경을 선호한다.",
    },
    options: [
      { id: "team", label_ko: "팀이 더 좋다", tags: { "team-work": 2, "solo-work": -1 } },
      { id: "mixed", label_ko: "둘 다", tags: { "team-work": 1, "solo-work": 1 } },
      { id: "solo", label_ko: "혼자가 편하다", tags: { "solo-work": 2, "team-work": -1 } },
    ],
  },
  {
    id: "e-pace",
    axis: "environment",
    stage: 1,
    prompt_ko: {
      A: "예측 못하는 변화가 더 재밌어요.",
      B: "빠른 변화 속도에서 더 잘 작동합니다.",
      C: "변화의 속도가 빠른 환경에서 활기를 얻는다.",
    },
    options: [
      { id: "fast", label_ko: "빠른 변화", tags: { "fast-change": 2, "stable-routine": -1, "startup-fit": 1 } },
      { id: "balanced", label_ko: "적당히", tags: {} },
      { id: "stable", label_ko: "안정된 흐름", tags: { "stable-routine": 2, "fast-change": -1, "corp-fit": 1 } },
    ],
  },
  {
    id: "e-place",
    axis: "environment",
    stage: 1,
    prompt_ko: {
      A: "출근 vs 재택, 어느 쪽이 잘 맞아요?",
      B: "근무 형태 선호도는 어느 쪽인가요?",
      C: "물리적 작업 환경에 대한 선호.",
    },
    options: [
      { id: "office", label_ko: "출근이 좋다", tags: { "office": 2 } },
      { id: "hybrid", label_ko: "하이브리드", tags: { "office": 1, "remote-friendly": 1 } },
      { id: "remote", label_ko: "재택이 좋다", tags: { "remote-friendly": 2 } },
    ],
  },
  {
    id: "e-org",
    axis: "environment",
    stage: 1,
    prompt_ko: {
      A: "스타트업 vs 큰 회사, 어디가 끌려요?",
      B: "조직 규모 선호는?",
      C: "조직 규모에 대한 적성.",
    },
    options: [
      { id: "startup", label_ko: "스타트업", tags: { "startup-fit": 2, "corp-fit": -1 } },
      { id: "scaleup", label_ko: "성장 중", tags: { "startup-fit": 1, "corp-fit": 1 } },
      { id: "corp", label_ko: "큰 회사", tags: { "corp-fit": 2, "startup-fit": -1 } },
    ],
  },
  {
    id: "e-visual",
    axis: "environment",
    stage: 1,
    prompt_ko: {
      A: "보기 좋게 만드는 데 시간 쓰는 거 안 아까워요.",
      B: "비주얼 디테일에 시간을 들이는 편입니다.",
      C: "시각적 결과물의 완성도에 민감하다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "loves-visuals": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "loves-visuals": 1 } },
      { id: "neutral", label_ko: "잘 모르겠다", tags: {} },
      { id: "no", label_ko: "별로", tags: { "loves-visuals": -1 } },
    ],
  },
];

// ============= 2차: 가치관 (values) — 6문항 =============
const stage2Values: Question[] = [
  {
    id: "v-stability",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "월급은 안정적인 게 가장 중요해요.",
      B: "안정적 보상이 우선합니다.",
      C: "보상의 안정성을 중시한다.",
    },
    options: [
      { id: "yes", label_ko: "매우 그렇다", tags: { "wants-stability": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "wants-stability": 1 } },
      { id: "no", label_ko: "별로", tags: { "wants-stability": -1 } },
    ],
  },
  {
    id: "v-impact",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "내가 한 일이 세상을 좀 바꾸면 좋겠어요.",
      B: "일의 사회적 임팩트가 동기 요인입니다.",
      C: "임팩트 지향성이 강하다.",
    },
    options: [
      { id: "yes", label_ko: "매우 그렇다", tags: { "wants-impact": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "wants-impact": 1 } },
      { id: "no", label_ko: "별로", tags: { "wants-impact": -1 } },
    ],
  },
  {
    id: "v-money",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "솔직히 돈이 많이 중요해요.",
      B: "보상 수준이 의사결정에 크게 작용합니다.",
      C: "물질적 보상을 중요한 변수로 둔다.",
    },
    options: [
      { id: "yes", label_ko: "매우 그렇다", tags: { "wants-money": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "wants-money": 1 } },
      { id: "no", label_ko: "별로", tags: { "wants-money": -1 } },
    ],
  },
  {
    id: "v-meaning",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "재미없으면 못 해요.",
      B: "일 자체의 의미가 핵심입니다.",
      C: "내재적 동기 의존도가 높다.",
    },
    options: [
      { id: "yes", label_ko: "매우 그렇다", tags: { "wants-meaning": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "wants-meaning": 1 } },
      { id: "no", label_ko: "별로", tags: { "wants-meaning": -1 } },
    ],
  },
  {
    id: "v-balance",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "내 시간 지키는 게 진짜 중요해요.",
      B: "워라밸을 양보하기 어렵습니다.",
      C: "삶의 균형 보존이 우선순위에 있다.",
    },
    options: [
      { id: "yes", label_ko: "매우 그렇다", tags: { "wants-balance": 2 } },
      { id: "kinda", label_ko: "약간", tags: { "wants-balance": 1 } },
      { id: "no", label_ko: "별로", tags: { "wants-balance": -1 } },
    ],
  },
  {
    id: "v-tradeoff",
    axis: "values",
    stage: 2,
    prompt_ko: {
      A: "큰 도전 vs 안정된 길, 어느 쪽?",
      B: "도전과 안정의 트레이드오프에서 어느 쪽?",
      C: "도전과 안정의 균형에서 자신의 위치.",
    },
    options: [
      { id: "challenge", label_ko: "도전", tags: { "wants-impact": 1, "wants-stability": -1, "fast-change": 1 } },
      { id: "balanced", label_ko: "균형", tags: {} },
      { id: "stable", label_ko: "안정", tags: { "wants-stability": 1, "stable-routine": 1 } },
    ],
  },
];

// ============= 3차: 성향 (personality) — 6문항 =============
const stage3Personality: Question[] = [
  {
    id: "p-plan",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "계획 짜는 거 좋아하는 편이에요.",
      B: "계획 수립부터 시작하는 편입니다.",
      C: "사전 계획 의존도가 높다.",
    },
    options: [
      { id: "yes", label_ko: "그렇다", tags: { "planner": 2, "improviser": -1 } },
      { id: "no", label_ko: "즉흥적", tags: { "improviser": 2, "planner": -1 } },
    ],
  },
  {
    id: "p-detail",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "디테일 빠지면 신경 쓰여요.",
      B: "디테일 정확성에 민감합니다.",
      C: "세부 사항에 주의력이 집중된다.",
    },
    options: [
      { id: "yes", label_ko: "디테일", tags: { "detail-oriented": 2, "big-picture": -1 } },
      { id: "balanced", label_ko: "균형", tags: {} },
      { id: "big", label_ko: "큰 그림", tags: { "big-picture": 2, "detail-oriented": -1 } },
    ],
  },
  {
    id: "p-energy",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "사람들이랑 있으면 에너지가 차요? 빠져요?",
      B: "대인 상호작용 후 에너지 변화는?",
      C: "에너지 수급 패턴.",
    },
    options: [
      { id: "ext", label_ko: "차오른다", tags: { "extrovert": 2, "introvert": -1 } },
      { id: "mid", label_ko: "케바케", tags: {} },
      { id: "int", label_ko: "빠진다", tags: { "introvert": 2, "extrovert": -1 } },
    ],
  },
  {
    id: "p-decision",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "결정 빠른 편이에요?",
      B: "의사결정 속도는?",
      C: "결정 속도의 일관된 패턴.",
    },
    options: [
      { id: "fast", label_ko: "빠르다", tags: { "improviser": 1, "big-picture": 1 } },
      { id: "med", label_ko: "보통", tags: {} },
      { id: "slow", label_ko: "신중하다", tags: { "planner": 1, "detail-oriented": 1 } },
    ],
  },
  {
    id: "p-feedback",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "피드백 받는 거 잘 받아들이는 편?",
      B: "외부 피드백에 대한 수용성?",
      C: "외부 인풋에 대한 개방성.",
    },
    options: [
      { id: "open", label_ko: "잘 받아들임", tags: { "team-work": 1 } },
      { id: "med", label_ko: "그때그때", tags: {} },
      { id: "guarded", label_ko: "자기 의견 강함", tags: { "solo-work": 1 } },
    ],
  },
  {
    id: "p-routine",
    axis: "personality",
    stage: 3,
    prompt_ko: {
      A: "반복되는 루틴 vs 매번 새로운 거?",
      B: "루틴 vs 새로움 선호?",
      C: "루틴화 vs 신선함 선호.",
    },
    options: [
      { id: "routine", label_ko: "루틴", tags: { "stable-routine": 1, "planner": 1 } },
      { id: "new", label_ko: "새로움", tags: { "fast-change": 1, "improviser": 1 } },
    ],
  },
];

// ============= Aggregate + validate =============
export const QUESTIONS: Question[] = [
  ...stage1Interest,
  ...stage1Environment,
  ...stage2Values,
  ...stage3Personality,
];

// 모든 question을 zod로 검증해서 시드가 망가지면 build 단계에서 잡히게.
const _validated = z.array(QuestionSchema).parse(QUESTIONS);

// 편의 selector
export function getQuestionsByStage(stage: 1 | 2 | 3): Question[] {
  return QUESTIONS.filter((q) => q.stage === stage);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}
```

> **NOTE**: 위 코드는 z.array(QuestionSchema).parse를 모듈 로드 시점에 호출. 빌드 시 실행되어 시드가 잘못되면 즉시 실패한다.

- [ ] **Step 2: 컴파일 확인**

```bash
cd day2/momentum && npx tsc --noEmit
```

Expected: 에러 없음.

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/data/questions.ts
git commit -m "feat(momentum): seed question pool (~25 questions, 4 axes, 3 personas)"
```

---

## Task 10: Define job catalog seed

**Files:**
- Create: `src/data/jobs.ts`

40~60개 직업. 카테고리 골고루 분포. 각 직업의 `score_weights`는 Task 9의 태그 사전과 동일한 키 사용.

> **분량 가이드**: 카테고리당 4~6개씩, 총 ~50개. 본 plan은 12개의 **시드 예시**를 보여준다. 실행 단계에서 같은 패턴으로 ~38개를 추가한다. 추가는 LLM 보조로 만들고 사람이 검수하는 방식이 효율적.

- [ ] **Step 1: jobs.ts 작성 (시드 12개 포함, 나머지 보강 표시)**

```ts
// src/data/jobs.ts
import type { Job } from "@/lib/schemas/job";
import { JobSchema } from "@/lib/schemas/job";
import { z } from "zod";

export const JOBS: Job[] = [
  // ===== design =====
  {
    slug: "product-designer",
    name_ko: "프로덕트 디자이너",
    category: "design",
    summary_ko: "사용자 문제를 인터페이스로 풀어내는 일. 리서치·와이어프레임·인터랙션·시스템 모두 다룬다.",
    next_steps_ko: "포트폴리오 1~3개의 사례 정리, Figma 숙련, 스타트업 인턴/주니어 포지션 지원.",
    score_weights: {
      "loves-craft": 2,
      "loves-visuals": 2,
      "loves-people": 1,
      "team-work": 1,
      "wants-meaning": 1,
      "detail-oriented": 1,
    },
  },
  {
    slug: "brand-designer",
    name_ko: "브랜드 디자이너",
    category: "design",
    summary_ko: "로고·타이포·캠페인·웹·패키지로 브랜드의 결을 만든다.",
    next_steps_ko: "브랜드 케이스 스터디 위주의 포트폴리오, 에이전시·인하우스 모두 지원 가능.",
    score_weights: {
      "loves-visuals": 2,
      "loves-craft": 2,
      "loves-words": 1,
      "team-work": 1,
      "wants-meaning": 1,
    },
  },
  // ===== engineering =====
  {
    slug: "frontend-engineer",
    name_ko: "프론트엔드 엔지니어",
    category: "engineering",
    summary_ko: "React/Next.js 같은 프레임워크로 웹 인터페이스를 구현. 성능·접근성·UX가 일상 관심사.",
    next_steps_ko: "TypeScript + React 한 작품, 오픈소스 기여 1건, 주니어 포지션.",
    score_weights: {
      "loves-systems": 2,
      "loves-craft": 1,
      "loves-visuals": 1,
      "fast-change": 1,
      "startup-fit": 1,
      "detail-oriented": 1,
    },
  },
  {
    slug: "backend-engineer",
    name_ko: "백엔드 엔지니어",
    category: "engineering",
    summary_ko: "API·DB·인프라를 다룸. 안정성·확장성·성능이 흔한 일과.",
    next_steps_ko: "한 언어(Go/Python/TS) 깊이, 시스템 디자인 학습, 인턴/주니어 지원.",
    score_weights: {
      "loves-systems": 2,
      "loves-numbers": 1,
      "solo-work": 1,
      "stable-routine": 1,
      "detail-oriented": 2,
    },
  },
  // ===== data =====
  {
    slug: "data-analyst",
    name_ko: "데이터 분석가",
    category: "data",
    summary_ko: "비즈니스 질문에 데이터로 답한다. SQL·BI 도구·시각화로 의사결정을 돕는다.",
    next_steps_ko: "SQL 자격수준, 공개 데이터로 분석 노트 1~2건, 주니어 분석가 지원.",
    score_weights: {
      "loves-numbers": 2,
      "loves-systems": 1,
      "team-work": 1,
      "wants-impact": 1,
      "detail-oriented": 2,
    },
  },
  {
    slug: "data-scientist",
    name_ko: "데이터 사이언티스트",
    category: "data",
    summary_ko: "통계·머신러닝으로 모델을 만들어 문제를 푼다. 실험 설계와 검증이 핵심.",
    next_steps_ko: "Kaggle 1건, 회귀/분류 모델 정리, 도메인 지식 강화, 주니어 포지션.",
    score_weights: {
      "loves-numbers": 2,
      "loves-systems": 2,
      "wants-impact": 1,
      "big-picture": 1,
      "detail-oriented": 1,
    },
  },
  // ===== business =====
  {
    slug: "product-manager",
    name_ko: "프로덕트 매니저",
    category: "business",
    summary_ko: "왜·무엇을·언제 만들지 정한다. 사용자·데이터·비즈니스 사이의 통역사.",
    next_steps_ko: "스타트업 PO 인턴, 사이드 프로젝트의 PM 역할 경험, PM 부트캠프 선택지.",
    score_weights: {
      "loves-people": 2,
      "loves-words": 1,
      "loves-numbers": 1,
      "team-work": 2,
      "big-picture": 2,
      "wants-impact": 1,
      "startup-fit": 1,
    },
  },
  {
    slug: "growth-marketer",
    name_ko: "그로스 마케터",
    category: "business",
    summary_ko: "퍼널 단계마다 가설을 세우고 실험으로 검증해 사용자·매출을 늘린다.",
    next_steps_ko: "GA4·SQL 기초, 광고 운영 실습, 스타트업 그로스 인턴.",
    score_weights: {
      "loves-numbers": 2,
      "loves-people": 1,
      "fast-change": 2,
      "startup-fit": 2,
      "wants-impact": 1,
    },
  },
  // ===== content =====
  {
    slug: "content-writer",
    name_ko: "콘텐츠 라이터",
    category: "content",
    summary_ko: "브랜드·제품·매체의 글을 쓴다. 톤과 구조로 메시지를 전달.",
    next_steps_ko: "공개 매체 기고 5건, 포트폴리오 정리, 인하우스/에이전시 지원.",
    score_weights: {
      "loves-words": 2,
      "loves-craft": 1,
      "solo-work": 1,
      "wants-meaning": 1,
      "introvert": 1,
    },
  },
  // ===== research =====
  {
    slug: "ux-researcher",
    name_ko: "UX 리서처",
    category: "research",
    summary_ko: "사용자 인터뷰·테스트·서베이로 의사결정의 근거를 만든다.",
    next_steps_ko: "정성·정량 방법론 학습, 사이드 프로젝트의 리서치 역할, 주니어 지원.",
    score_weights: {
      "loves-people": 2,
      "loves-words": 1,
      "team-work": 1,
      "wants-meaning": 1,
      "detail-oriented": 2,
      "big-picture": 1,
    },
  },
  // ===== service =====
  {
    slug: "customer-success",
    name_ko: "고객 성공 매니저",
    category: "service",
    summary_ko: "고객이 제품에서 가치를 얻도록 돕는 일. 온보딩·교육·관계 관리.",
    next_steps_ko: "B2B SaaS 회사 CS 주니어, 영문 커뮤니케이션 가능하면 가산.",
    score_weights: {
      "loves-people": 2,
      "team-work": 1,
      "extrovert": 1,
      "wants-impact": 1,
    },
  },
  // ===== creative =====
  {
    slug: "video-editor",
    name_ko: "영상 편집자",
    category: "creative",
    summary_ko: "촬영본을 흐름·리듬·메시지로 다듬는 일. 다이렉터·모션과 협업이 잦음.",
    next_steps_ko: "Premiere/DaVinci 프로젝트 3건, 유튜브·브랜드 클라이언트 작업.",
    score_weights: {
      "loves-craft": 2,
      "loves-visuals": 2,
      "solo-work": 1,
      "detail-oriented": 1,
    },
  },
  // ===== TODO: implementation 단계에서 추가 ~38개 =====
  // 카테고리별로 균등 분포하도록:
  // design: ux-designer, motion-designer, illustrator, design-system-engineer
  // engineering: mobile-engineer, devops, ml-engineer, qa-engineer, security-engineer
  // data: bi-analyst, data-engineer, analytics-engineer
  // business: ops-manager, biz-dev, sales, account-manager, finance-analyst, hr-recruiter, hr-people-ops
  // content: editor, copywriter, youtuber, podcast-producer, technical-writer
  // operations: project-manager, supply-chain, office-ops
  // research: market-researcher, scientist
  // education: teacher, instructional-designer, edtech-curriculum
  // service: counselor, retail-manager, cs-agent
  // creative: photographer, art-director, game-designer, sound-designer
  // 각 항목은 위 12개와 동일 schema, score_weights는 axis 일관성을 보장하도록 검수.
];

// 시드 검증
const _validated = z.array(JobSchema).parse(JOBS);

// slug uniqueness 검증
const _slugs = new Set(JOBS.map((j) => j.slug));
if (_slugs.size !== JOBS.length) {
  throw new Error("[jobs.ts] duplicate job slug detected");
}

export function getJobBySlug(slug: string): Job | undefined {
  return JOBS.find((j) => j.slug === slug);
}
```

- [ ] **Step 2: 12개 검증 + 38개 보강**

이 단계는 실행 시간이 길다. 한 번에 다 채우지 말고 카테고리당 한 사이클씩 추가 → 빌드 → 다음 카테고리. 각 직업의 `score_weights`는 다음 휴리스틱:
- 가장 강한 연관 태그 1~2개 → weight 2
- 부수 연관 태그 2~3개 → weight 1
- 명백히 반대 태그 → weight -1 (드물게)
- 중립 태그는 명시하지 않음 (Object 키 누락 OK)

각 직업당 score_weights 객체는 4~7개 키 정도가 적당.

- [ ] **Step 3: 컴파일 + 모듈 검증 통과 확인**

```bash
cd day2/momentum && npx tsc --noEmit && node --import tsx -e "import('./src/data/jobs.ts').then(m => console.log('OK', m.JOBS.length, 'jobs'))"
```

> tsx가 없으면 `npm install -D tsx` 후 진행. 또는 tsc로만 검증.

Expected: `OK 50 jobs` (목표) 또는 보강 진행 중인 개수.

- [ ] **Step 4: Commit (점진적)**

추가가 한 묶음 끝날 때마다 커밋:
```bash
git add day2/momentum/src/data/jobs.ts
git commit -m "feat(momentum): seed job catalog (initial 12 + design category extras)"
```

마지막 커밋:
```bash
git commit -m "feat(momentum): job catalog complete (~50 jobs across 10 categories)"
```

---

## Task 11: Seed jobs into Supabase

**Files:**
- Create: `scripts/seed-jobs.ts`
- Modify: `package.json` (add script)

`src/data/jobs.ts`의 JOBS 배열을 Supabase `job` 테이블에 upsert(slug 기준).

- [ ] **Step 1: scripts/seed-jobs.ts 작성**

```ts
// scripts/seed-jobs.ts
import { createClient } from "@supabase/supabase-js";
import { JOBS } from "../src/data/jobs";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("SUPABASE env vars missing. Check .env.local");
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  console.log(`Seeding ${JOBS.length} jobs...`);

  const rows = JOBS.map((j) => ({
    slug: j.slug,
    name_ko: j.name_ko,
    category: j.category,
    summary_ko: j.summary_ko,
    next_steps_ko: j.next_steps_ko,
    score_weights: j.score_weights,
  }));

  // slug 기준 upsert. 기존 row가 있으면 덮어쓴다.
  const { error, count } = await admin
    .from("job")
    .upsert(rows, { onConflict: "slug", count: "exact" });

  if (error) {
    console.error(error);
    process.exit(1);
  }
  console.log(`OK upserted ${count} rows`);
}

main();
```

- [ ] **Step 2: package.json에 script 추가**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "seed:jobs": "tsx --env-file=.env.local scripts/seed-jobs.ts"
  }
}
```

- [ ] **Step 3: tsx 설치 (없을 경우)**

```bash
npm install -D tsx
```

- [ ] **Step 4: 시드 실행**

```bash
cd day2/momentum && npm run seed:jobs
```

Expected: `OK upserted N rows` (N = JOBS.length).

- [ ] **Step 5: Supabase에서 확인**

`mcp__supabase__execute_sql` 호출:
```sql
select count(*) from public.job;
select slug, name_ko, category from public.job order by category, slug limit 20;
```

Expected: 행 개수 == JOBS.length.

- [ ] **Step 6: Commit**

```bash
git add day2/momentum/scripts/seed-jobs.ts day2/momentum/package.json day2/momentum/package-lock.json
git commit -m "feat(momentum): seed jobs script + npm run seed:jobs"
```

---

## Task 12: Scoring function

**Files:**
- Create: `src/lib/recommend/score.ts`

순수 함수: 답변 배열 + job 카탈로그 → top-N 추천. LLM 호출 없음. 결정적.

알고리즘:
1. 답변에서 태그→누적 가중치 맵을 만든다. (각 옵션의 `tags`를 합산)
2. 각 job의 `score_weights`와 사용자 태그 맵을 dot product. (job_score = Σ tag_user × tag_job)
3. 점수로 내림차순 정렬, top N 반환.

- [ ] **Step 1: score.ts 작성**

```ts
// src/lib/recommend/score.ts
import type { Answer, Question } from "@/lib/schemas/question";
import type { Job } from "@/lib/schemas/job";
import { getQuestionById } from "@/data/questions";

export type ScoredJob = {
  job: Job;
  score: number;
};

export function buildUserTagWeights(
  answers: Answer[],
  questions: Question[] = [],
): Record<string, number> {
  const tagMap: Record<string, number> = {};
  for (const ans of answers) {
    const q = questions.length
      ? questions.find((qq) => qq.id === ans.question_id)
      : getQuestionById(ans.question_id);
    if (!q) continue;
    const opt = q.options.find((o) => o.id === ans.option_id);
    if (!opt) continue;
    for (const [tag, weight] of Object.entries(opt.tags)) {
      tagMap[tag] = (tagMap[tag] ?? 0) + weight;
    }
  }
  return tagMap;
}

export function scoreJob(
  userTags: Record<string, number>,
  job: Job,
): number {
  let s = 0;
  for (const [tag, jobWeight] of Object.entries(job.score_weights)) {
    const userWeight = userTags[tag] ?? 0;
    s += userWeight * jobWeight;
  }
  return s;
}

export function topJobs(
  answers: Answer[],
  jobs: Job[],
  n = 5,
  questions?: Question[],
): ScoredJob[] {
  const userTags = buildUserTagWeights(answers, questions);
  const scored: ScoredJob[] = jobs.map((job) => ({
    job,
    score: scoreJob(userTags, job),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n);
}
```

- [ ] **Step 2: 수동 sanity check**

Node REPL에서 (또는 임시 스크립트로) 다음 시나리오를 돌려본다:

시나리오: 흥미 = numbers 강함 + 환경 = solo + values = stability 강함 → `data-analyst`이나 `backend-engineer` 같은 systems/numbers 직업이 top에 와야 함.

```bash
cat <<'EOF' > /tmp/score-check.ts
import { topJobs } from "./src/lib/recommend/score";
import { JOBS } from "./src/data/jobs";

const fakeAnswers = [
  { question_id: "i-numbers", option_id: "yes" }, // loves-numbers +2
  { question_id: "i-systems", option_id: "yes" }, // loves-systems +2
  { question_id: "e-team-vs-solo", option_id: "solo" }, // solo-work +2, team-work -1
  { question_id: "e-pace", option_id: "stable" }, // stable-routine +2
  { question_id: "v-stability", option_id: "yes" }, // wants-stability +2
];

const top = topJobs(fakeAnswers, JOBS, 5);
console.log(top.map((s) => `${s.job.slug}: ${s.score}`));
EOF
cd day2/momentum && npx tsx /tmp/score-check.ts
```

Expected: 상위에 `backend-engineer`, `data-analyst` 가 보여야 함.

- [ ] **Step 3: 컴파일**

```bash
cd day2/momentum && npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add day2/momentum/src/lib/recommend/score.ts
git commit -m "feat(momentum): deterministic job scoring function"
```

---

## Task 13: OpenRouter LLM wrapper

**Files:**
- Create: `src/lib/llm/openrouter.ts`

OpenRouter API에 chat completion 호출. JSON 응답 강제(zod 검증). retry 1회, 30초 timeout.

OpenRouter API: `POST https://openrouter.ai/api/v1/chat/completions`. OpenAI 호환 스펙. 인증 헤더 `Authorization: Bearer <OPENROUTER_API_KEY>`. 권장 헤더 `HTTP-Referer`, `X-Title`도 포함.

- [ ] **Step 1: openrouter.ts 작성**

```ts
// src/lib/llm/openrouter.ts
import { z } from "zod";

const DEFAULT_MODEL = process.env.OPENROUTER_MODEL ?? "anthropic/claude-haiku-4.5";
const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export class LLMError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "LLMError";
  }
}

async function callOnce(messages: ChatMessage[], signal: AbortSignal): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new LLMError("OPENROUTER_API_KEY missing");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://momentum.local",
      "X-Title": "Momentum",
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages,
      response_format: { type: "json_object" },
      temperature: 0.5,
    }),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new LLMError(`OpenRouter ${res.status}: ${txt}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== "string") {
    throw new LLMError("OpenRouter response missing message.content");
  }
  return content;
}

/**
 * Chat completion with JSON-mode output, validated against a zod schema.
 * One retry on parse/validation failure.
 */
export async function chatJson<T extends z.ZodType>(
  schema: T,
  messages: ChatMessage[],
  opts: { timeoutMs?: number } = {},
): Promise<z.infer<T>> {
  const timeoutMs = opts.timeoutMs ?? 30_000;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);

  try {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const raw = await callOnce(messages, ac.signal);
        const parsed = JSON.parse(raw);
        return schema.parse(parsed);
      } catch (e) {
        lastErr = e;
        // 첫 시도 실패 → 모델에게 직전 출력이 invalid라고 알리고 재시도
        if (attempt === 0) {
          messages = [
            ...messages,
            {
              role: "user",
              content:
                "직전 응답을 JSON으로 파싱하지 못했거나 스키마와 불일치합니다. 정확한 JSON 형식으로 다시 응답해 주세요.",
            },
          ];
        }
      }
    }
    throw new LLMError("Chat JSON failed after retry", lastErr);
  } finally {
    clearTimeout(t);
  }
}
```

- [ ] **Step 2: 수동 sanity check**

임시 호출:
```bash
cat <<'EOF' > /tmp/llm-check.ts
import { chatJson } from "./src/lib/llm/openrouter";
import { z } from "zod";

const schema = z.object({ greeting: z.string() });
const r = await chatJson(schema, [
  { role: "system", content: "You return JSON {greeting: string}." },
  { role: "user", content: "한국어로 인사해주세요." },
]);
console.log(r);
EOF
cd day2/momentum && npx tsx --env-file=.env.local /tmp/llm-check.ts
```

Expected: `{ greeting: "..." }` 출력.

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/lib/llm/openrouter.ts
git commit -m "feat(momentum): openrouter chat-json wrapper with retry + zod validation"
```

---

## Task 14: Explanation generator

**Files:**
- Create: `src/lib/recommend/explain.ts`

Top-N job + 사용자 답변 요약 → 각 job의 `reasoning_ko` 카피를 LLM으로 생성. 한 호출에 N개 일괄.

- [ ] **Step 1: explain.ts 작성**

```ts
// src/lib/recommend/explain.ts
import type { Persona } from "@/lib/schemas/persona";
import { PERSONA_TONE } from "@/lib/schemas/persona";
import type { ScoredJob } from "./score";
import type { Recommendation } from "@/lib/schemas/result";
import { LLMExplanationResponseSchema } from "@/lib/schemas/result";
import { chatJson } from "@/lib/llm/openrouter";
import type { Answer } from "@/lib/schemas/question";
import { getQuestionById } from "@/data/questions";

function summarizeAnswers(answers: Answer[]): string {
  const lines: string[] = [];
  for (const a of answers) {
    const q = getQuestionById(a.question_id);
    if (!q) continue;
    const opt = q.options.find((o) => o.id === a.option_id);
    if (!opt) continue;
    // Use the C variant prompt (가장 중립) for the summary regardless of persona.
    lines.push(`- ${q.prompt_ko.C} → ${opt.label_ko}`);
  }
  return lines.join("\n");
}

const TONE_INSTRUCTIONS: Record<Persona, string> = {
  A: "친근한 구어체로, 너무 가볍지 않게. '~해요' 어미. 이모지 없음.",
  B: "차분하고 직설적. 결론 먼저. '~합니다' 어미.",
  C: "에디토리얼·관조적. 단언보다 관찰. 짧고 정확하게.",
};

export async function explainRecommendations(
  scored: ScoredJob[],
  answers: Answer[],
  persona: Persona,
): Promise<Recommendation[]> {
  const summary = summarizeAnswers(answers);

  const jobsForPrompt = scored.map((s) => ({
    slug: s.job.slug,
    name: s.job.name_ko,
    category: s.job.category,
    summary: s.job.summary_ko,
  }));

  const messages = [
    {
      role: "system" as const,
      content:
        `당신은 한국어 커리어 코치입니다. 사용자의 답변과 직업 정보를 받아, 각 직업이 사용자에게 왜 잘 맞을지 80~150자 분량으로 설명합니다.\n\n` +
        `톤: ${TONE_INSTRUCTIONS[persona]}\n\n` +
        `반드시 다음 JSON 형식으로만 응답:\n` +
        `{"explanations": [{"job_slug": "...", "reasoning_ko": "..."}]}\n\n` +
        `각 reasoning_ko는 사용자의 구체적 답변 한두 가지를 자연스럽게 인용해서 그 직업과 어떻게 연결되는지 보여주세요.`,
    },
    {
      role: "user" as const,
      content:
        `[사용자 답변 요약]\n${summary}\n\n` +
        `[추천된 직업 후보]\n${JSON.stringify(jobsForPrompt, null, 2)}\n\n` +
        `위 직업 각각에 대해 reasoning_ko를 만들어주세요. 응답은 \`explanations\` 배열에 ${scored.length}개 모두 포함되어야 합니다.`,
    },
  ];

  const parsed = await chatJson(LLMExplanationResponseSchema, messages);

  // 매칭: scored 순서를 보존하면서 reasoning_ko를 붙인다.
  const reasoningBySlug = new Map(
    parsed.explanations.map((e) => [e.job_slug, e.reasoning_ko]),
  );

  return scored.map<Recommendation>((s) => ({
    job_slug: s.job.slug,
    job_name_ko: s.job.name_ko,
    job_category: s.job.category,
    score: s.score,
    reasoning_ko:
      reasoningBySlug.get(s.job.slug) ??
      `${s.job.summary_ko}`, // fallback: 직업 요약을 그대로 사용 (LLM이 슬러그를 빠뜨린 경우)
  }));
}
```

- [ ] **Step 2: 컴파일**

```bash
cd day2/momentum && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/lib/recommend/explain.ts
git commit -m "feat(momentum): LLM-based explanation generator (persona-aware tone)"
```

---

## Task 15: Anon session cookie helper

**Files:**
- Create: `src/lib/session/anon.ts`

쿠키 이름 `momentum_anon`. 값: 랜덤 ULID/UUID. httpOnly, sameSite=lax, 6개월 만료.

> Next.js 16: `cookies()` async, `set/delete`는 server function 또는 route handler에서만.

- [ ] **Step 1: anon.ts 작성**

```ts
// src/lib/session/anon.ts
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

const COOKIE_NAME = "momentum_anon";
const SIX_MONTHS = 60 * 60 * 24 * 30 * 6;

/** 읽기 전용. Server Component에서 호출 가능. */
export async function getAnonToken(): Promise<string | null> {
  const c = await cookies();
  return c.get(COOKIE_NAME)?.value ?? null;
}

/** Server Function 안에서만 호출. 없으면 새로 발급, 있으면 그대로 반환. */
export async function ensureAnonToken(): Promise<string> {
  const c = await cookies();
  const existing = c.get(COOKIE_NAME)?.value;
  if (existing) return existing;
  const token = randomUUID();
  c.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SIX_MONTHS,
  });
  return token;
}

/** 가입 후 정리. */
export async function clearAnonToken(): Promise<void> {
  const c = await cookies();
  c.delete(COOKIE_NAME);
}
```

- [ ] **Step 2: 컴파일**

```bash
cd day2/momentum && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/lib/session/anon.ts
git commit -m "feat(momentum): anonymous session token cookie helper"
```

---

## Task 16: Server actions skeleton

**Files:**
- Create: `src/app/actions/session.ts`

server action 4개:
- `createSession(persona)` — 익명 토큰 발급(없으면) + quiz_session row 생성. 반환: session_id.
- `submitAnswers(session_id, stage, answers[])` — quiz_answer rows insert.
- `generateResult(session_id, stage)` — 해당 stage까지의 답변 모아 → score → LLM explain → result row insert. 반환: Recommendation[].
- `attachToUser(session_id)` — 가입/로그인 후 호출. anon_token 매칭 검증 → user_id를 세션·profile 등에 연결 + 쿠키 정리.

> 익명 세션의 RLS: 정책상 anon_token만으로는 RLS를 통과 못 하므로, 이 server action들은 **service_role 클라이언트**를 만들어 사용한다. 클라이언트가 직접 anon_token을 갖고 Supabase에 접근하지 않고, server action 안에서 토큰 검증 후 admin client로 처리하는 구조.

- [ ] **Step 1: session.ts 작성**

```ts
// src/app/actions/session.ts
"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { PersonaSchema } from "@/lib/schemas/persona";
import { AnswerSchema, QuestionStageSchema } from "@/lib/schemas/question";
import { ensureAnonToken, getAnonToken, clearAnonToken } from "@/lib/session/anon";
import { JOBS } from "@/data/jobs";
import { topJobs } from "@/lib/recommend/score";
import { explainRecommendations } from "@/lib/recommend/explain";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Recommendation } from "@/lib/schemas/result";

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}

export async function createSession(personaInput: string): Promise<{ session_id: string }> {
  const persona = PersonaSchema.parse(personaInput);
  const token = await ensureAnonToken();
  const admin = adminClient();
  const { data, error } = await admin
    .from("quiz_session")
    .insert({ anon_token: token, persona })
    .select("id")
    .single();
  if (error) throw new Error(`createSession: ${error.message}`);
  return { session_id: data.id };
}

const SubmitAnswersInput = z.object({
  session_id: z.string().uuid(),
  stage: QuestionStageSchema,
  answers: z.array(AnswerSchema).min(1),
});

export async function submitAnswers(input: z.infer<typeof SubmitAnswersInput>) {
  const { session_id, stage, answers } = SubmitAnswersInput.parse(input);
  const token = await getAnonToken();
  const admin = adminClient();

  // 세션 소유권 검증: anon_token이 맞거나, 인증된 user의 세션이거나.
  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, user_id, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token && sess.anon_token !== token) {
    throw new Error("session does not belong to this client");
  }
  // user_id 검증은 attachToUser 이후에만 발생. 여기서는 anon만 검증.

  const rows = answers.map((a) => ({
    session_id,
    question_id: a.question_id,
    option_id: a.option_id,
    stage,
  }));
  const { error } = await admin.from("quiz_answer").insert(rows);
  if (error) throw new Error(`submitAnswers: ${error.message}`);
  return { ok: true };
}

export async function generateResult(
  session_id: string,
  stage: 1 | 2 | 3,
): Promise<{ recommendations: Recommendation[] }> {
  const token = await getAnonToken();
  const admin = adminClient();

  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token && sess.anon_token !== token) {
    throw new Error("session does not belong to this client");
  }

  // 해당 stage 이하의 모든 답변을 가져와 누적 사용
  const { data: answers, error: aErr } = await admin
    .from("quiz_answer")
    .select("question_id, option_id, stage")
    .eq("session_id", session_id)
    .lte("stage", stage);
  if (aErr) throw new Error(`generateResult.answers: ${aErr.message}`);

  const scored = topJobs(
    (answers ?? []).map((a) => ({
      question_id: a.question_id,
      option_id: a.option_id,
    })),
    JOBS,
    5,
  );

  const recommendations = await explainRecommendations(
    scored,
    (answers ?? []).map((a) => ({
      question_id: a.question_id,
      option_id: a.option_id,
    })),
    sess.persona as "A" | "B" | "C",
  );

  // 결과 저장
  const { error: rErr } = await admin
    .from("result")
    .insert({ session_id, stage, recommendations });
  if (rErr) throw new Error(`generateResult.save: ${rErr.message}`);

  return { recommendations };
}

export async function attachToUser(session_id: string) {
  const token = await getAnonToken();
  if (!token) throw new Error("no anon token");

  const supa = await getSupabaseServerClient();
  const { data: { user } } = await supa.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const admin = adminClient();
  const { data: sess, error: sErr } = await admin
    .from("quiz_session")
    .select("id, anon_token, persona")
    .eq("id", session_id)
    .single();
  if (sErr || !sess) throw new Error("session not found");
  if (sess.anon_token !== token) throw new Error("token mismatch");

  // 1) profile upsert
  await admin
    .from("profile")
    .upsert({ user_id: user.id, persona: sess.persona, updated_at: new Date().toISOString() });

  // 2) 세션을 user_id로 옮긴다 (anon_token 비움)
  const { error } = await admin
    .from("quiz_session")
    .update({ user_id: user.id, anon_token: null })
    .eq("id", session_id);
  if (error) throw new Error(`attachToUser: ${error.message}`);

  // 3) 쿠키 정리
  await clearAnonToken();
  return { ok: true };
}
```

- [ ] **Step 2: 컴파일**

```bash
cd day2/momentum && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add day2/momentum/src/app/actions/session.ts
git commit -m "feat(momentum): server actions for session/answer/result/attach"
```

---

## Task 17: Temporary debug page for verification

**Files:**
- Create: `src/app/_debug/page.tsx`

UI 구현 전에 server action들이 제대로 돌아가는지 확인하는 임시 페이지. Plan 2 시작 시점에 삭제한다.

- [ ] **Step 1: _debug/page.tsx 작성**

```tsx
// src/app/_debug/page.tsx
import { createSession, submitAnswers, generateResult } from "@/app/actions/session";
import { getQuestionsByStage } from "@/data/questions";

export const dynamic = "force-dynamic";

async function runEndToEnd() {
  "use server";
  const { session_id } = await createSession("C");

  // stage 1 모든 질문에 첫 옵션 선택
  const stage1 = getQuestionsByStage(1);
  await submitAnswers({
    session_id,
    stage: 1,
    answers: stage1.map((q) => ({ question_id: q.id, option_id: q.options[0].id })),
  });

  const r = await generateResult(session_id, 1);
  return { session_id, recommendations: r.recommendations };
}

export default async function DebugPage() {
  let result: Awaited<ReturnType<typeof runEndToEnd>> | null = null;
  let error: string | null = null;
  try {
    result = await runEndToEnd();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">/_debug — end-to-end smoke</h1>
      {error && (
        <pre className="bg-red-50 text-red-900 p-4 rounded text-sm whitespace-pre-wrap">
          {error}
        </pre>
      )}
      {result && (
        <>
          <p className="text-sm text-m-ink/60 mb-2">session: {result.session_id}</p>
          <ol className="space-y-3">
            {result.recommendations.map((r) => (
              <li key={r.job_slug} className="border border-m-hairline rounded p-4">
                <div className="text-sm uppercase tracking-wide text-m-ink/50">
                  {r.job_category} · score {r.score}
                </div>
                <div className="text-lg font-medium mt-1">{r.job_name_ko}</div>
                <p className="mt-2 text-sm text-m-ink/80">{r.reasoning_ko}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </main>
  );
}
```

- [ ] **Step 2: dev에서 검증**

```bash
cd day2/momentum && npm run dev
```

브라우저: `http://localhost:3000/_debug`. 다음 확인:
- 에러 없이 페이지 로드
- session uuid 출력
- 5개 직업 카드 렌더링 (이름·카테고리·점수·LLM 설명)
- 설명 카피 톤이 페르소나 C에 맞게 관조적/중립

만약 에러가 나면 server console과 페이지의 빨간 박스에 메시지 표시. 일반적인 원인:
- `.env.local` 키 누락 → "OPENROUTER_API_KEY missing" 또는 supabase 401
- LLM 응답 스키마 mismatch → retry 1회 후 LLMError
- Supabase RLS 거부 → service_role 키 미설정

- [ ] **Step 3: Supabase에서 row 확인**

`mcp__supabase__execute_sql`:
```sql
select id, anon_token, persona, created_at from public.quiz_session order by created_at desc limit 3;
select count(*) from public.quiz_answer where session_id = (select id from public.quiz_session order by created_at desc limit 1);
select stage, jsonb_array_length(recommendations) as n from public.result order by created_at desc limit 3;
```

Expected: 가장 최근 세션·답변 10개·결과 1행이 보임.

- [ ] **Step 4: Commit**

```bash
git add day2/momentum/src/app/_debug/page.tsx
git commit -m "chore(momentum): temporary _debug page for end-to-end smoke (remove in Plan 2)"
```

---

## Plan 1 완료 체크리스트

- [ ] Task 1~17 모두 commit 완료
- [ ] `npm run build` 통과
- [ ] `/_debug` 페이지에서 5개 추천 + LLM 설명이 정상 렌더링
- [ ] Supabase에 세션·답변·결과 row가 들어감
- [ ] `.env.local`은 git에 들어가지 않음(이미 `.gitignore`로 제외)
- [ ] `untitled.pen`은 그대로 둠 (Pencil 작업의 출발점)

이 시점에서 Plan 2 (UI 구현)를 작성할 수 있다. Plan 2의 전제: Plan 1 완료 + Pencil 디자인 8화면 사용자 승인.

## 알려진 후속 작업 (Plan 2/3에서 처리)

- 직업 시드 38개 보강 (Task 10에서 시작, Plan 2 초기에 마무리해도 무방)
- 페르소나·결과 카테고리별 컬러블록 매핑 확정 (Pencil 단계에서 결정)
- shadcn 컴포넌트 추가 (`button`, `card`, `dialog`, `radio-group`, `progress` 등) — UI 구현 시점에 `npx shadcn add ...`
- Supabase Auth 설정 (이메일·Google) — Plan 3
- `/_debug` 페이지 삭제
