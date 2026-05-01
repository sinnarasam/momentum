# Momentum

> 취향에 맞는 직업을 찾아주는 모바일 우선 웹앱.

흥미·환경·가치관·성향 4축의 짧은 설문으로 사용자에게 잘 맞을 수 있는 직업을 추천합니다. 1차(필수) → 2차(가치관) → 3차(성향) 단계적 페이싱으로 빠른 첫 결과 + 점진적 정밀화.

## 화면

<table>
<tr>
<td><img src="screen-1-landing.png" width="240" /></td>
<td><img src="screen-2-persona-pick.png" width="240" /></td>
<td><img src="screen-3-survey-card.png" width="240" /></td>
</tr>
<tr align="center">
<td>Landing</td><td>Persona pick</td><td>Survey</td>
</tr>
<tr>
<td><img src="screen-4-1.png" width="240" /></td>
<td><img src="screen-5-2-3.png" width="240" /></td>
<td><img src="screen-6.png" width="240" /></td>
</tr>
<tr align="center">
<td>1차 결과</td><td>3차 결과</td><td>가입 시트</td>
</tr>
<tr>
<td><img src="screen-7.png" width="240" /></td>
<td></td><td></td>
</tr>
<tr align="center">
<td>마이페이지</td><td></td><td></td>
</tr>
</table>

## 디자인 원칙

[`DESIGN.md`](./DESIGN.md) — 흑·백 모노크롬 코어를 풀블리드 파스텔 컬러블록(라임·라일락·크림·민트·핑크·코랄·네이비)이 끊어 들어가는 에디토리얼 시스템. Pill 버튼만 사용, `figmaSans` 자리는 Geist로 대체.

## 스택

- **Next.js 16.2.4** (App Router · Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (in-CSS config) + **shadcn** (`base-nova` style)
- **Supabase** — Postgres + RLS + Auth (Plan 3에서 활성화)
- **OpenRouter** — Claude Haiku 4.5로 추천 이유 카피 생성
- **zod** — 스키마 검증 (질문 풀, 직업 카탈로그, LLM 응답)

## 추천 엔진

**Deterministic scoring + LLM 설명** 분리:

1. 사용자 답변에서 태그 가중치 누적
2. `job × tag` 매트릭스로 직업별 점수 계산 (순수 함수, 결정적)
3. Top-N 직업 + 답변 요약 → OpenRouter LLM이 페르소나 톤에 맞춰 reasoning 카피 생성

직업명은 LLM이 만들지 않고 사전 큐레이션된 카탈로그에서만 — 일관성 보장 + hallucination 통제.

## 페르소나 (사용자 선택)

| 키 | 대상 | 톤 | 컬러블록 |
|---|---|---|---|
| **A** | 진로 탐색 중인 20대 | 친근·구어체 | 라임 |
| **B** | 1~5년차 커리어 전환 | 차분·직설 | 라일락 |
| **C** | 자기이해 중심 모든 성인 | 에디토리얼·중립 | 크림 |

같은 답이라도 페르소나에 따라 결과 카피와 추천의 framing이 달라집니다.

## 라우트

```
/                                 랜딩 (라임 CTA → 시작)
/quiz/persona                     페르소나 픽 (A/B/C)
/quiz/[stage]/[step]              설문 카드 (페르소나별 표현 + 진행도)
/result/[sessionId]               결과 (1차/2차/3차 분기)
/result/[sessionId]/job/[jobSlug] 직업 상세 (왜 맞는지 + 다음 단계)
/me                               마이페이지 (저장된 결과 + 페르소나 수정)
```

## 시작하기

```bash
# 1. 의존성
npm install

# 2. 환경변수 — .env.local.example 참고
cp .env.local.example .env.local
# .env.local에 Supabase/OpenRouter 키 채우기

# 3. Supabase 마이그레이션 (supabase/migrations/20260502_momentum_initial.sql)
# Supabase MCP 또는 supabase CLI로 적용

# 4. 직업 시드
npm run seed:jobs

# 5. dev server
npm run dev
```

`.env.local`에 필요한 5개 키:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL` (기본: `anthropic/claude-haiku-4.5`)

## 문서

- [`docs/superpowers/specs/2026-05-01-momentum-design.md`](./docs/superpowers/specs/2026-05-01-momentum-design.md) — 제품 스펙 (12 섹션)
- [`docs/superpowers/plans/2026-05-01-momentum-foundation.md`](./docs/superpowers/plans/2026-05-01-momentum-foundation.md) — Plan 1 (백엔드)
- [`docs/superpowers/plans/2026-05-02-momentum-ui.md`](./docs/superpowers/plans/2026-05-02-momentum-ui.md) — Plan 2 (UI)
- [`AGENTS.md`](./AGENTS.md) — Next.js 16 작업 시 주의사항

## 알려진 한계 / Plan 3 보류 작업

- Supabase Auth 연동 (이메일 + Google OAuth) — 지금은 UI만 있음
- 마이페이지 mock 데이터 → 실 user 데이터 교체
- 직업 카탈로그 12개 → ~50개 보강
- Loading / error / empty 상태 처리
- 결과 공유 (SNS) — MVP에서는 제외

## 빌드 & 배포

```bash
npm run build  # Turbopack production build
npm start      # 프로덕션 서버
```

[Vercel](https://vercel.com)에 GitHub 연동으로 자동 배포 가능 — env vars만 dashboard에 입력하면 끝.
