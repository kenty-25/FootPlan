import type { PlanDraft, PlanDrill, PlanFormValues } from './types';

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
    drills: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createBlankDrill(): PlanDrill {
  return {
    id: crypto.randomUUID(),
    name: '',
    durationMinutes: 15,
  };
}

export function calculateTotalMinutes(drills: readonly PlanDrill[]): number {
  return drills.reduce((total, drill) => total + drill.durationMinutes, 0);
}

export function calculateTimeDifference(
  drills: readonly PlanDrill[],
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
