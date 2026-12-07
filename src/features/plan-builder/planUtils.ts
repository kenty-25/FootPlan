import {
  planReviewInputSchema,
  planSchema,
  type Plan,
  type PlanDraft,
  type PlanDrill,
  type PlanFormValues,
  type PlanReview,
  type PlanReviewInput,
  type ReviewTargetField,
} from './types';

type DrillReviewField = Extract<ReviewTargetField, `drill${string}`>;

const drillReviewFields: Record<DrillReviewField, keyof PlanDrill> = {
  drillName: 'name',
  drillDurationMinutes: 'durationMinutes',
  drillParticipants: 'participants',
  drillCourtSize: 'courtSize',
  drillEquipment: 'equipment',
  drillOrganization: 'organization',
  drillContent: 'content',
  drillRules: 'rules',
  drillCoachingPoints: 'coachingPoints',
  drillProgression: 'progression',
  drillSimplification: 'simplification',
  drillDiagramNotes: 'diagramNotes',
};

export function isDrillReviewField(
  field: ReviewTargetField,
): field is DrillReviewField {
  return field in drillReviewFields;
}

export function createBlankPlan(now = new Date()): PlanDraft {
  const timestamp = now.toISOString();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 10);

  return {
    id: crypto.randomUUID(),
    title: '',
    date: localDate,
    teamName: '',
    category: 'U-12',
    theme: '',
    objective: '',
    participantCount: null,
    targetMinutes: 90,
    venue: '',
    coach: '',
    notes: '',
    participantBreakdown: '',
    weather: '',
    temperatureC: null,
    wind: '',
    drills: [],
    reviews: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createBlankDrill(): PlanDrill {
  return {
    id: crypto.randomUUID(),
    name: '',
    durationMinutes: 15,
    participants: '',
    courtSize: '',
    equipment: '',
    organization: '',
    content: '',
    rules: '',
    coachingPoints: '',
    progression: '',
    simplification: '',
    diagramNotes: '',
  };
}

export function calculateTotalMinutes(
  drills: readonly Pick<PlanDrill, 'durationMinutes'>[],
): number {
  return drills.reduce((total, drill) => total + drill.durationMinutes, 0);
}

export function calculateTimeDifference(
  drills: readonly Pick<PlanDrill, 'durationMinutes'>[],
  targetMinutes: number,
): number {
  return calculateTotalMinutes(drills) - targetMinutes;
}

export function toPlanFormValues(plan: PlanDraft): PlanFormValues {
  return {
    title: plan.title,
    date: plan.date,
    teamName: plan.teamName,
    category: plan.category,
    theme: plan.theme,
    objective: plan.objective,
    ...(plan.participantCount == null
      ? {}
      : { participantCount: plan.participantCount }),
    targetMinutes: plan.targetMinutes,
    venue: plan.venue,
    coach: plan.coach,
    notes: plan.notes,
    participantBreakdown: plan.participantBreakdown ?? '',
    weather: plan.weather ?? '',
    temperatureC: plan.temperatureC ?? null,
    wind: plan.wind ?? '',
    drills: plan.drills.map((drill) => ({ ...drill })),
  };
}

export function formatPlanDate(value: string): string {
  if (!value) {
    return '実施日未設定';
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.valueOf())) {
    return '実施日未設定';
  }

  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export const reviewTargetLabels: Record<ReviewTargetField, string> = {
  title: '指導案タイトル',
  date: '実施日',
  teamName: 'チーム名',
  category: '対象カテゴリー',
  theme: '指導テーマ',
  objective: '指導目的',
  participantCount: '対象人数',
  targetMinutes: '目標練習時間',
  venue: 'グラウンド・会場',
  coach: '指導者',
  notes: '備考',
  participantBreakdown: '学年別人数',
  weather: '天候',
  temperatureC: '気温',
  wind: '風・風向',
  drillName: '練習メニュー名',
  drillDurationMinutes: '練習メニュー時間',
  drillParticipants: '練習人数',
  drillCourtSize: 'コートサイズ',
  drillEquipment: '使用用具',
  drillOrganization: 'オーガナイズ',
  drillContent: '練習内容',
  drillRules: 'ルール',
  drillCoachingPoints: '指導ポイント・留意点',
  drillProgression: 'うまくいく場合の発展',
  drillSimplification: '難しい場合の調整',
  drillDiagramNotes: '図解メモ',
};

function currentReviewValue(
  plan: Plan,
  targetField: ReviewTargetField,
  drillId: string | null,
): string | null {
  switch (targetField) {
    case 'title':
      return plan.title;
    case 'date':
      return plan.date;
    case 'teamName':
      return plan.teamName;
    case 'category':
      return plan.category;
    case 'theme':
      return plan.theme;
    case 'objective':
      return plan.objective;
    case 'participantCount':
      return plan.participantCount === null
        ? ''
        : String(plan.participantCount);
    case 'targetMinutes':
      return String(plan.targetMinutes);
    case 'venue':
      return plan.venue;
    case 'coach':
      return plan.coach;
    case 'notes':
      return plan.notes;
    case 'participantBreakdown':
      return plan.participantBreakdown;
    case 'weather':
      return plan.weather;
    case 'temperatureC':
      return plan.temperatureC === null ? '' : String(plan.temperatureC);
    case 'wind':
      return plan.wind;
    default: {
      if (!isDrillReviewField(targetField)) {
        return null;
      }
      const drill = plan.drills.find((item) => item.id === drillId);
      if (!drill) {
        return null;
      }
      return String(drill[drillReviewFields[targetField]]);
    }
  }
}

function assertReviewIsOpen(plan: Plan, reviewId: string): PlanReview {
  const review = plan.reviews.find((item) => item.id === reviewId);
  if (!review) {
    throw new Error('対象のレビューが見つかりません。');
  }
  if (review.status !== 'open') {
    throw new Error('このレビューはすでに対応済みです。');
  }
  return review;
}

export function addPlanReview(
  plan: Plan,
  input: PlanReviewInput,
  now = new Date(),
): Plan {
  const result = planReviewInputSchema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? 'レビュー内容を確認してください。', {
      cause: result.error,
    });
  }

  const reviewInput = result.data;
  const targetsDrill =
    reviewInput.targetField === 'drillName' ||
    reviewInput.targetField === 'drillDurationMinutes';
  if (
    targetsDrill &&
    !plan.drills.some((drill) => drill.id === reviewInput.drillId)
  ) {
    throw new Error('レビュー対象の練習メニューが見つかりません。');
  }

  const timestamp = now.toISOString();
  const review: PlanReview = {
    id: crypto.randomUUID(),
    ...reviewInput,
    originalValue: currentReviewValue(
      plan,
      reviewInput.targetField,
      reviewInput.drillId,
    ),
    status: 'open',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return planSchema.parse({
    ...plan,
    updatedAt: timestamp,
    reviews: [...plan.reviews, review],
  });
}

function parseIntegerSuggestion(value: string, label: string): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(`${label}は1以上の整数で入力してください。`);
  }
  return Number(value);
}

function parseTemperatureSuggestion(value: string): number | null {
  if (value === '') {
    return null;
  }
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) {
    throw new Error('気温は数値で入力してください。');
  }
  const temperature = Number(value);
  if (temperature < -50 || temperature > 60) {
    throw new Error('気温は-50℃から60℃の範囲で入力してください。');
  }
  return temperature;
}

function updateDrillFromReview(
  drill: PlanDrill,
  field: DrillReviewField,
  value: string,
): PlanDrill {
  switch (field) {
    case 'drillName':
      return { ...drill, name: value };
    case 'drillDurationMinutes':
      return {
        ...drill,
        durationMinutes: parseIntegerSuggestion(value, '練習時間'),
      };
    case 'drillParticipants':
      return { ...drill, participants: value };
    case 'drillCourtSize':
      return { ...drill, courtSize: value };
    case 'drillEquipment':
      return { ...drill, equipment: value };
    case 'drillOrganization':
      return { ...drill, organization: value };
    case 'drillContent':
      return { ...drill, content: value };
    case 'drillRules':
      return { ...drill, rules: value };
    case 'drillCoachingPoints':
      return { ...drill, coachingPoints: value };
    case 'drillProgression':
      return { ...drill, progression: value };
    case 'drillSimplification':
      return { ...drill, simplification: value };
    case 'drillDiagramNotes':
      return { ...drill, diagramNotes: value };
  }
}

function updateReviewStatus(
  plan: Plan,
  reviewId: string,
  status: 'applied' | 'dismissed' | 'acknowledged',
  now: Date,
): Plan {
  const timestamp = now.toISOString();
  return planSchema.parse({
    ...plan,
    updatedAt: timestamp,
    reviews: plan.reviews.map((review) =>
      review.id === reviewId
        ? { ...review, status, updatedAt: timestamp }
        : review,
    ),
  });
}

export function applyPlanReviewSuggestion(
  plan: Plan,
  reviewId: string,
  now = new Date(),
): Plan {
  const review = assertReviewIsOpen(plan, reviewId);
  if (review.suggestedValue === null) {
    throw new Error('このレビューには反映できる修正提案がありません。');
  }
  if (
    currentReviewValue(plan, review.targetField, review.drillId) !==
    review.originalValue
  ) {
    throw new Error(
      'レビュー作成後に対象項目が変更されています。現在の内容を確認してください。',
    );
  }

  const value = review.suggestedValue;
  const updatedPlan: Partial<Plan> = {};
  const targetField = review.targetField;

  switch (targetField) {
    case 'title':
      updatedPlan.title = value;
      break;
    case 'date':
      updatedPlan.date = value;
      break;
    case 'teamName':
      updatedPlan.teamName = value;
      break;
    case 'category':
      updatedPlan.category = value;
      break;
    case 'theme':
      updatedPlan.theme = value;
      break;
    case 'objective':
      updatedPlan.objective = value;
      break;
    case 'participantCount':
      updatedPlan.participantCount =
        value === '' ? null : parseIntegerSuggestion(value, '対象人数');
      break;
    case 'targetMinutes':
      updatedPlan.targetMinutes = parseIntegerSuggestion(value, '目標時間');
      break;
    case 'venue':
      updatedPlan.venue = value;
      break;
    case 'coach':
      updatedPlan.coach = value;
      break;
    case 'notes':
      updatedPlan.notes = value;
      break;
    case 'participantBreakdown':
      updatedPlan.participantBreakdown = value;
      break;
    case 'weather':
      updatedPlan.weather = value;
      break;
    case 'temperatureC':
      updatedPlan.temperatureC = parseTemperatureSuggestion(value);
      break;
    case 'wind':
      updatedPlan.wind = value;
      break;
    default: {
      if (!isDrillReviewField(targetField)) {
        throw new Error('レビュー対象の項目が正しくありません。');
      }
      const drillIndex = plan.drills.findIndex(
        (drill) => drill.id === review.drillId,
      );
      if (drillIndex === -1) {
        throw new Error('レビュー対象の練習メニューが見つかりません。');
      }

      updatedPlan.drills = plan.drills.map((drill, index) =>
        index === drillIndex
          ? updateDrillFromReview(drill, targetField, value)
          : drill,
      );
      break;
    }
  }

  const updated = planSchema.safeParse({
    ...plan,
    ...updatedPlan,
    updatedAt: now.toISOString(),
    reviews: plan.reviews.map((item) =>
      item.id === reviewId
        ? { ...item, status: 'applied', updatedAt: now.toISOString() }
        : item,
    ),
  });
  if (!updated.success) {
    throw new Error('提案を指導案に反映できません。内容を確認してください。', {
      cause: updated.error,
    });
  }
  return updated.data;
}

export function dismissPlanReview(
  plan: Plan,
  reviewId: string,
  now = new Date(),
): Plan {
  const review = assertReviewIsOpen(plan, reviewId);
  if (review.suggestedValue === null) {
    throw new Error('修正提案のないレビューは確認済みにしてください。');
  }
  return updateReviewStatus(plan, reviewId, 'dismissed', now);
}

export function acknowledgePlanReview(
  plan: Plan,
  reviewId: string,
  now = new Date(),
): Plan {
  const review = assertReviewIsOpen(plan, reviewId);
  if (review.suggestedValue !== null) {
    throw new Error('修正提案のあるレビューは反映または見送りを選択してください。');
  }
  return updateReviewStatus(plan, reviewId, 'acknowledged', now);
}
