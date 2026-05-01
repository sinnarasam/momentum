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

// ============= 2차: 가치관 (values) =============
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

// ============= 3차: 성향 (personality) =============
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

export const QUESTIONS: Question[] = [
  ...stage1Interest,
  ...stage1Environment,
  ...stage2Values,
  ...stage3Personality,
];

// Validate at module load — broken seed will throw at startup.
const _validated = z.array(QuestionSchema).parse(QUESTIONS);
void _validated;

export function getQuestionsByStage(stage: 1 | 2 | 3): Question[] {
  return QUESTIONS.filter((q) => q.stage === stage);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}
