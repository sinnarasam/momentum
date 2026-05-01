# Momentum — 취향 기반 직업 추천 서비스

- **Date**: 2026-05-01
- **Status**: Design (pre-implementation)
- **Project root**: `day2/momentum/`

---

## 1. 제품 개요

Momentum은 사용자의 **취향**(흥미·일하는 환경 선호·가치관·성향)을 단계적으로 수집해, 잘 맞을 가능성이 높은 직업을 추천하는 모바일 우선 웹 서비스다.

핵심 가치 주장: "1~2분 안에 첫 추천을 보고, 더 정확한 결과를 원하면 스스로 깊이를 더한다."

대상은 페르소나 셋 중 **사용자 본인이 선택**한다:
- **A. 진로 탐색 중인 20대 초중반** — 친근·구어체 톤
- **B. 1~5년차 직장인의 커리어 전환** — 차분·직설 톤
- **C. 자기이해 중심의 모든 성인** — 에디토리얼·중립 톤

페르소나는 카피 톤·문항 표현·결과 화면 카피에 영향을 주며, **마이페이지에서 변경 가능**하다.

## 2. 목표와 비목표

### 목표 (MVP)
- 8~10문항짜리 1차 설문으로 약 1~2분 이내에 첫 추천 결과를 제공한다.
- 사용자가 원할 때 2차(가치관)·3차(성향) 설문을 추가해 추천을 정밀화한다.
- 익명으로 퀴즈를 풀 수 있고, 결과를 저장하고 싶을 때 가입한다(deferred auth).
- DESIGN.md의 에디토리얼+컬러블록 시스템을 모바일 화면에 적용해 시각적 정체성을 확립한다.

### 비목표 (MVP에서 제외)
- 다국어 지원 — 한국어 전용.
- 다크모드 — 라이트만. DESIGN.md도 다크 미정의.
- 외부 채용 데이터 연동(사람인/잡코리아/원티드 등) — 직업 데이터는 큐레이션된 사전.
- SNS 공유 카드 — 결과 화면의 "공유" 액션 없음.
- 사용자 간 소셜 기능(피드, 코멘트, 좋아요).
- 실시간 적응형 설문(질문마다 LLM 호출) — 정적 문항 셋 사용.

## 3. 사용자 흐름 (User Flow)

```
랜딩 → 페르소나 픽 (A/B/C)
      ↓
설문 1차 (흥미 + 환경, 8~10문항)
      ↓
1차 결과 (직업 카드 3~5개 + 매칭 이유 + 다음 액션)
      ↓
        ├── "더 정확하게" → 설문 2차 (가치관) → 2차 결과
        │                                     ↓
        │                                     "더 정확하게" → 설문 3차 (성향) → 3차 결과
        │
        ├── "저장하기" → 가입/로그인 시트 → 마이페이지에 저장
        │
        └── "다시 풀기" → 페르소나 픽으로 복귀
```

**중요한 흐름 결정**:
- 페르소나 픽은 가입 이전에 일어나며, 익명 세션에 저장된다(localStorage 또는 쿠키 기반 임시 ID).
- 설문 진행 중에는 가입을 요구하지 않는다. 가입은 결과 저장 시점에만 발생한다.
- 가입 후, 익명 세션의 답변·결과를 신규 계정으로 이관한다.

## 4. 설문 구조

총 4축, 단계적(layered) 페이싱:

| 단계 | 축 | 문항 수 | 누적 시점 |
|---|---|---|---|
| 1차 (필수) | 흥미(B) + 환경(D) | 8~10 | 첫 결과 직전 |
| 2차 (선택) | 가치관(C) | 5~6 | 1차 결과 화면에서 선택적 진입 |
| 3차 (선택) | 성향(A) | 5~6 | 2차 결과 화면에서 선택적 진입 |

각 문항은:
- 한 화면에 한 질문 (모바일 친화).
- 진행도 표시(상단 1px 진행바).
- 응답 형식은 **5점 리커트** 또는 **2~4지선다** 중 문항 성격에 맞게.
- 페르소나에 따라 같은 핵심 질문이 리워딩된다 (질문 ID는 같지만 표시 텍스트가 다름).

## 5. 추천 엔진

**Deterministic scoring + LLM 설명** 방식:

1. **점수 계산 (deterministic)**: Supabase에 사전 정의된 `job × tag` 매트릭스를 두고, 사용자의 답변에서 추출한 태그 가중치와 곱해 직업별 점수를 계산. Top N(보통 5)을 산출.
2. **설명 생성 (LLM)**: Top N 직업 각각에 대해, OpenRouter LLM이 사용자의 답변 요약·페르소나·해당 직업의 메타데이터를 받아 "왜 잘 맞는지" 카피를 생성. 한 호출에 N개를 일괄 생성한다.

이 분리의 이점:
- 추천 자체는 결정적이라 같은 답이면 같은 결과(테스트 가능).
- LLM hallucination이 직업명에는 영향을 주지 않고, 설명 카피에만 영향(범위 통제).
- LLM 호출 빈도가 낮음(한 결과 페이지당 1~2회).

### 데이터 흐름
```
answers[] → tag extraction → job scoring → top-N → LLM explain (1 call) → result page
```

## 6. 직업 카탈로그

`job` 테이블을 Supabase에 두고 **40~60개의 직업을 큐레이션 시드 데이터로** 적재.

각 직업 레코드:
- `id`, `slug`, `name_ko`, `category` (e.g. "디자인", "엔지니어링", "데이터", "비즈니스", "콘텐츠")
- `summary_ko` — 1~2문장 소개
- `tags` — 직업과 연결된 취향 태그 배열 (예: `["sees-the-big-picture", "team-collab", "stable-environment"]`)
- `score_weights` — 태그별 가중치 (직업×태그 매트릭스의 한 행)
- `next_steps_ko` — 진입 경로 카피 (페르소나별로 가져갈지는 화면 구성 시 결정)

태그 사전(예시): 약 20~30개의 태그로 4축을 커버. 태그 정의는 실제 시드 작업 시 확정.

## 7. 인증 & 영속성

- **인증 제공자**: Supabase Auth (MCP 사용).
- **방식**: Email + 비밀번호 + Google OAuth.
- **익명 → 가입 이관**: 익명 세션 ID로 누적된 답변·결과를 가입 시 새 user_id에 연결.
- **세션**: Supabase 클라이언트의 기본 세션 관리. Next.js App Router에서 server component 차원의 인증 헬퍼 사용.

### 데이터 모델 (Supabase)

```
profile (user_id PK)
  ├── persona ("A" | "B" | "C")
  └── created_at, updated_at

quiz_session (id PK)
  ├── user_id (nullable - 익명 허용)
  ├── anon_token (nullable - 익명일 때 사용)
  ├── persona
  └── created_at

quiz_answer (id PK)
  ├── session_id FK
  ├── question_id
  ├── answer_value (jsonb)
  └── stage (1 | 2 | 3)

job (id PK, seed data)
  ├── slug, name_ko, category
  ├── summary_ko
  ├── tags (text[])
  ├── score_weights (jsonb)
  └── next_steps_ko

result (id PK)
  ├── session_id FK
  ├── stage (1 | 2 | 3)
  ├── recommendations (jsonb) — [{job_id, score, reasoning_ko}, ...]
  └── created_at
```

`anon_token` 도입으로 가입 전 결과를 보존한다. 가입 시 `user_id`를 매핑하고 토큰은 정리한다.

**`profile.persona` vs `quiz_session.persona`**: `profile.persona`는 사용자의 *현재* 페르소나(마이페이지에서 변경되는 값). `quiz_session.persona`는 해당 세션을 시작한 시점에 선택했던 값으로, 결과 재현성을 위해 세션에 고정한다. 따라서 사용자가 페르소나를 바꿔도 과거 저장된 결과의 톤은 보존된다.

## 8. 기술 스택

이미 결정된 부분:
- **Frontend**: Next.js 16.2.4 (App Router) + React 19 + TypeScript.
- **Styling**: Tailwind v4 (in-CSS config) + shadcn (`base-nova` style, `neutral` baseColor).
- **Icons**: lucide-react.
- **Backend / DB / Auth**: Supabase (MCP).
- **LLM**: OpenRouter 경유. 기본 모델은 **Claude Haiku 4.5** (`anthropic/claude-haiku-4.5`), 환경변수로 교체 가능.
- **Build**: Turbopack (Next.js 기본).

추가로 결정한 것:
- **폼 검증**: 가벼운 유틸 사용. zod로 schema 정의(설문 문항 스키마와 LLM 응답 스키마에 모두 사용).
- **API 라우트**: Next.js Route Handlers. LLM 호출은 서버에서만(키 노출 방지).
- **상태 관리**: 익명 세션 → server actions + React 19 hooks. 클라이언트 글로벌 상태 라이브러리는 도입하지 않음.
- **테스트**: MVP에선 도입하지 않음(vibe-coding 범위). 향후 vitest 도입 가능성만 열어둔다.

## 9. 화면 인벤토리 (Pencil 디자인 범위)

| # | 화면 | 핵심 요소 | 페르소나별 변형 |
|---|---|---|---|
| 1 | 랜딩 | 헤드라인, "1분 시작" CTA | 없음 |
| 2 | 페르소나 픽 | A/B/C 카드 3개 | 자체 화면 |
| 3 | 설문 카드 (재사용 템플릿) | 한 질문, 응답 옵션, 진행도, "이전" | 카피 톤 |
| 4 | 1차 결과 | 추천 직업 카드 3~5, 매칭 이유, 2차 진입 CTA, "저장" 띠 | 카피 톤·CTA 문구 |
| 5 | 2차/3차 결과 | 1차 결과 + 추가 섹션 | 동일 |
| 6 | 가입/로그인 시트 | 이메일 + Google OAuth | 없음 |
| 7 | 마이페이지 | 저장된 결과 목록, 페르소나 수정, 다시 풀기 | 없음 |
| 8 | 결과 상세 | 한 직업의 긴 설명, 관련 직무, 다음 액션 | 카피 톤 |

이 8화면을 Pencil에서 디자인하고, 사용자 승인 이후 코드 작업에 들어간다.

## 10. 디자인 시스템 매핑

DESIGN.md(Figma-inspired editorial system)을 momentum에 어떻게 적용하는가:

- **모노크롬 코어**: 헤더/푸터/기본 카드/CTA는 흑·백 + hairline border.
- **컬러블록 사용처**:
  - 페르소나 카드: A=lime, B=lilac, C=cream(또는 사용자 테스트 후 재배정).
  - 결과 카테고리 헤더: "디자인" 분야는 pink, "데이터/엔지니어링"은 mint, "비즈니스"는 cream, "콘텐츠"는 coral, "그 외"는 navy. (시드 데이터 작성 시 확정)
  - 강조 한 군데에만 magenta promo (예: "지금 가입하고 결과 저장하기" 같은 한 번만 등장하는 CTA).
- **타이포**: figmaSans/figmaMono은 라이선스 부재로 **Geist + Geist Mono** 대체(DESIGN.md의 "Note on Font Substitutes" 섹션 그대로).
- **버튼**: 모든 CTA는 pill (`rounded-full`). 아이콘 버튼은 원형.
- **모바일 적용**: 768px 이하에서 컬러블록의 둥근 모서리를 제거해 풀블리드 포스터 효과(DESIGN.md "Responsive Behavior" 따름).

## 11. 라우팅 (Next.js App Router 초안)

```
/                       랜딩
/quiz/persona           페르소나 픽
/quiz/[stage]/[step]    설문 카드 (stage: 1|2|3, step: 1..N)
/result/[sessionId]     결과 (stage 별 섹션을 다 포함)
/result/[sessionId]/job/[jobSlug]   결과 상세
/me                     마이페이지 (요인증)
/auth/signin            가입/로그인
```

서버 컴포넌트가 기본. 설문 응답 제출과 LLM 호출은 server actions로.

## 12. 위험과 미결 사항

- **직업 데이터 큐레이션 비용**: 40~60개 직업의 태그 부여·가중치·카피 작성에 적지 않은 시간이 든다. 시드 데이터를 누가/어떻게 만들지(수기, LLM 보조 등)를 implementation plan 단계에서 결정.
- **설문 문항 자체의 품질**: 4축 × 표현 페르소나 3 = 같은 질문도 표현이 3가지. 약 25문항 × 3 = 75개의 카피가 필요. 페르소나별 변형은 LLM 보조로 만들고 사람이 검수하는 식으로 갈 수 있다.
- **LLM 응답 품질·일관성**: Haiku 4.5의 한국어 카피 톤 일관성은 사전 검증 필요. 프롬프트 안에 페르소나·직업·매칭 답변을 명시적으로 넣고, 응답을 zod 스키마로 검증.
- **익명 → 가입 이관의 동시성**: 동일 anon_token이 여러 디바이스에 존재할 가능성은 낮지만 0은 아님. 충돌 시 가장 최근 세션 우선으로 단순화.
- **shadcn `base-nova` 스타일과 DESIGN.md 톤의 충돌**: `base-nova`는 모던 SaaS 톤이라 컬러블록 에디토리얼 톤과 결이 다를 수 있음. 컴포넌트 단위로 DESIGN.md 토큰을 덮어쓰는 작업이 필요.

---

## Implementation Plan으로 가는 다음 단계

이 문서가 사용자 승인을 받으면, `superpowers:writing-plans` 스킬로 다음을 작성한다:

1. Pencil 디자인 8화면 — 디자인 → 사용자 승인.
2. Supabase 스키마 마이그레이션 + 시드 데이터.
3. 페르소나·설문·결과 라우팅 골격.
4. 추천 엔진(점수 계산 + LLM 호출).
5. Auth + 익명 세션 이관.
6. 마이페이지·결과 상세.
7. 디자인 시스템 적용(DESIGN.md 토큰을 Tailwind/shadcn에 매핑).

각 단계는 별도 PR/체크포인트로 진행한다.
