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
});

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
  drills: z.array(planDrillSchema).max(30, '練習メニューは30件まで登録できます。'),
});

export const planSchema = planFormSchema.extend({
  participantCount: participantCountSchema.nullable(),
  id: z.string().uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const storedPlansSchema = z.array(planSchema);

export type PlanDrill = z.infer<typeof planDrillSchema>;
export type PlanFormValues = z.input<typeof planFormSchema>;
export type Plan = z.infer<typeof planSchema>;
export type PlanDraft = PlanFormValues & Pick<Plan, 'id' | 'createdAt' | 'updatedAt'>;
