import type { Job } from "@/lib/schemas/job";
import { JobSchema } from "@/lib/schemas/job";
import { z } from "zod";

export const JOBS: Job[] = [
  // ===== design =====
  {
    slug: "product-designer",
    name_ko: "프로덕트 디자이너",
    category: "design",
    summary_ko:
      "사용자 문제를 인터페이스로 풀어내는 일. 리서치·와이어프레임·인터랙션·시스템 모두 다룬다.",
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
    summary_ko:
      "React/Next.js 같은 프레임워크로 웹 인터페이스를 구현. 성능·접근성·UX가 일상 관심사.",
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
  //   design: ux-designer, motion-designer, illustrator, design-system-engineer
  //   engineering: mobile-engineer, devops, ml-engineer, qa-engineer, security-engineer
  //   data: bi-analyst, data-engineer, analytics-engineer
  //   business: ops-manager, biz-dev, sales, account-manager, finance-analyst, hr-recruiter, hr-people-ops
  //   content: editor, copywriter, technical-writer, podcast-producer, youtuber
  //   operations: project-manager, supply-chain, office-ops
  //   research: market-researcher, scientist
  //   education: teacher, instructional-designer, edtech-curriculum
  //   service: counselor, retail-manager, cs-agent
  //   creative: photographer, art-director, game-designer, sound-designer
  // 각 항목 score_weights 휴리스틱:
  //   가장 강한 연관 태그 1~2개 → weight 2
  //   부수 연관 태그 2~3개 → weight 1
  //   명백히 반대 태그 → weight -1 (드물게)
  //   중립 태그는 키 누락
  //   객체당 4~7 키
];

const _validated = z.array(JobSchema).parse(JOBS);
void _validated;

const _slugs = new Set(JOBS.map((j) => j.slug));
if (_slugs.size !== JOBS.length) {
  throw new Error("[jobs.ts] duplicate job slug detected");
}

export function getJobBySlug(slug: string): Job | undefined {
  return JOBS.find((j) => j.slug === slug);
}
