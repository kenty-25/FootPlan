import { z } from 'zod';

const dateSchema = z.string().refine((value) => {
  if (value === '') {
    return true;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value
  );
}, '実施日を正しく入力してください。');

const participantCountSchema = z
  .number({ error: '対象人数を数値で入力してください。' })
  .int({ error: '対象人数は整数で入力してください。' })
  .min(1, { error: '対象人数は1人以上で入力してください。' })
  .max(999, { error: '対象人数は999人以下で入力してください。' });

const durationSchema = z
  .number({ error: '練習時間を数値で入力してください。' })
  .int({ error: '練習時間は整数で入力してください。' })
  .min(1, { error: '練習時間は1分以上で入力してください。' })
  .max(1440, { error: '練習時間は1440分以下で入力してください。' });

const targetMinutesSchema = z
  .number({ error: '目標時間を数値で入力してください。' })
  .int({ error: '目標時間は整数で入力してください。' })
  .min(1, { error: '目標時間は1分以上で入力してください。' })
  .max(1440, { error: '目標時間は1440分以下で入力してください。' });

export const planDrillSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1, '練習メニュー名を入力してください。').max(80),
  durationMinutes: durationSchema,
  participants: z.string().trim().max(120).default(''),
  courtSize: z.string().trim().max(120).default(''),
  equipment: z.string().trim().max(500).default(''),
  organization: z.string().trim().max(2000).default(''),
  content: z.string().trim().max(2000).default(''),
  rules: z.string().trim().max(2000).default(''),
  coachingPoints: z.string().trim().max(2000).default(''),
  progression: z.string().trim().max(1000).default(''),
  simplification: z.string().trim().max(1000).default(''),
  diagramNotes: z.string().trim().max(500).default(''),
});

const drillReviewTargetFields = [
  'drillName',
  'drillDurationMinutes',
  'drillParticipants',
  'drillCourtSize',
  'drillEquipment',
  'drillOrganization',
  'drillContent',
  'drillRules',
  'drillCoachingPoints',
  'drillProgression',
  'drillSimplification',
  'drillDiagramNotes',
] as const;

export const planFormSchema = z.object({
  title: z.string().trim().min(1, '指導案タイトルを入力してください。').max(100),
  date: dateSchema,
  teamName: z.string().trim().max(100),
  category: z.string().trim().min(1, '対象カテゴリーを入力してください。').max(40),
  theme: z.string().trim().max(120),
  objective: z.string().trim().max(1000),
  participantCount: participantCountSchema.nullable().optional(),
  targetMinutes: targetMinutesSchema,
  venue: z.string().trim().max(120),
  coach: z.string().trim().max(100),
  notes: z.string().trim().max(2000),
  participantBreakdown: z.string().trim().max(200).default(''),
  weather: z.string().trim().max(80).default(''),
  temperatureC: z
    .number({ error: '気温を数値で入力してください。' })
    .min(-50, { error: '気温は-50℃以上で入力してください。' })
    .max(60, { error: '気温は60℃以下で入力してください。' })
    .nullable()
    .default(null),
  wind: z.string().trim().max(80).default(''),
  drills: z.array(planDrillSchema).max(30, '練習メニューは30件まで登録できます。'),
});

export const reviewTargetFieldSchema = z.enum([
  'title',
  'date',
  'teamName',
  'category',
  'theme',
  'objective',
  'participantCount',
  'targetMinutes',
  'venue',
  'coach',
  'notes',
  'participantBreakdown',
  'weather',
  'temperatureC',
  'wind',
  ...drillReviewTargetFields,
]);

export const planReviewInputSchema = z
  .object({
    reviewerName: z
      .string()
      .trim()
      .min(1, 'レビュー担当者名を入力してください。')
      .max(100),
    targetField: reviewTargetFieldSchema,
    drillId: z.string().uuid().nullable(),
    comment: z
      .string()
      .trim()
      .min(1, 'コメント・修正理由を入力してください。')
      .max(2000),
    suggestedValue: z.string().trim().max(2000).nullable(),
  })
  .superRefine((review, context) => {
    const targetsDrill = drillReviewTargetFields.some(
      (field) => field === review.targetField,
    );

    if (targetsDrill && review.drillId === null) {
      context.addIssue({
        code: 'custom',
        path: ['drillId'],
        message: '対象の練習メニューを選択してください。',
      });
    }

    if (!targetsDrill && review.drillId !== null) {
      context.addIssue({
        code: 'custom',
        path: ['drillId'],
        message: '練習メニューを対象にする場合のみ選択してください。',
      });
    }
  });

export const planReviewSchema = z.object({
  id: z.string().uuid(),
  reviewerName: z.string().trim().min(1).max(100),
  targetField: reviewTargetFieldSchema,
  drillId: z.string().uuid().nullable(),
  originalValue: z.string().max(2000).nullable().default(null),
  comment: z.string().trim().min(1).max(2000),
  suggestedValue: z.string().trim().max(2000).nullable(),
  status: z.enum(['open', 'applied', 'dismissed', 'acknowledged']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const planSchema = planFormSchema.extend({
  participantCount: participantCountSchema.nullable(),
  id: z.string().uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  reviews: z.array(planReviewSchema).default([]),
});

export const storedPlansSchema = z.array(planSchema);

export type PlanDrill = z.infer<typeof planDrillSchema>;
export type PlanFormValues = z.input<typeof planFormSchema>;
export type PlanFormOutput = z.output<typeof planFormSchema>;
export type PlanReviewInput = z.input<typeof planReviewInputSchema>;
export type PlanReview = z.infer<typeof planReviewSchema>;
export type ReviewTargetField = z.infer<typeof reviewTargetFieldSchema>;
export type Plan = z.infer<typeof planSchema>;
export type PlanDraft = Plan;
