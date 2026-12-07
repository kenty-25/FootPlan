import { describe, expect, it } from 'vitest';
import {
  acknowledgePlanReview,
  addPlanReview,
  applyPlanReviewSuggestion,
  calculateTimeDifference,
  calculateTotalMinutes,
  createBlankPlan,
  createBlankDrill,
  dismissPlanReview,
} from './planUtils';
import { planSchema, type PlanDrill } from './types';

describe('plan time calculations', () => {
  const drills: PlanDrill[] = [
    {
      ...createBlankDrill(),
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'ウォームアップ',
      durationMinutes: 15,
    },
    {
      ...createBlankDrill(),
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'パス練習',
      durationMinutes: 25,
    },
  ];

  it('sums the session durations and compares them with the target', () => {
    expect(calculateTotalMinutes(drills)).toBe(40);
    expect(calculateTimeDifference(drills, 60)).toBe(-20);
    expect(calculateTimeDifference(drills, 40)).toBe(0);
    expect(calculateTimeDifference(drills, 30)).toBe(10);
  });

  it('returns zero for a session with no drills', () => {
    expect(calculateTotalMinutes([])).toBe(0);
  });
});

describe('plan review suggestions', () => {
  const plan = planSchema.parse({
    ...createBlankPlan(),
    title: '練習計画',
    theme: 'パスの質',
    drills: [
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'パス練習',
        durationMinutes: 20,
      },
    ],
  });

  it('applies an accepted field suggestion without mutating the original plan', () => {
    const reviewedPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'theme',
      drillId: null,
      comment: 'テーマを具体化しましょう。',
      suggestedValue: '前進を意識したパス',
    });
    const reviewId = reviewedPlan.reviews[0]?.id;
    expect(reviewId).toBeTruthy();

    const updatedPlan = applyPlanReviewSuggestion(reviewedPlan, reviewId!);

    expect(updatedPlan.theme).toBe('前進を意識したパス');
    expect(updatedPlan.reviews[0]?.status).toBe('applied');
    expect(updatedPlan.reviews[0]?.originalValue).toBe('パスの質');
    expect(plan.theme).toBe('パスの質');
    expect(reviewedPlan.reviews[0]?.status).toBe('open');
  });

  it('applies a drill duration suggestion and recalculates the total', () => {
    const drillId = plan.drills[0]!.id;
    const reviewedPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'drillDurationMinutes',
      drillId,
      comment: 'この練習はもう少し時間を取りましょう。',
      suggestedValue: '30',
    });
    const reviewId = reviewedPlan.reviews[0]!.id;

    const updatedPlan = applyPlanReviewSuggestion(reviewedPlan, reviewId);

    expect(updatedPlan.drills[0]?.durationMinutes).toBe(30);
    expect(calculateTotalMinutes(updatedPlan.drills)).toBe(30);
  });

  it('applies a coaching-point suggestion to the selected drill', () => {
    const drillId = plan.drills[0]!.id;
    const reviewedPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'drillCoachingPoints',
      drillId,
      comment: '見る場所を明確にしましょう。',
      suggestedValue: '受ける前に周囲を確認する',
    });

    const updatedPlan = applyPlanReviewSuggestion(
      reviewedPlan,
      reviewedPlan.reviews[0]!.id,
    );

    expect(updatedPlan.drills[0]?.coachingPoints).toBe(
      '受ける前に周囲を確認する',
    );
    expect(updatedPlan.reviews[0]?.status).toBe('applied');
  });

  it('rejects invalid numeric suggestions and allows a review to be dismissed', () => {
    const reviewedPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'targetMinutes',
      drillId: null,
      comment: '目標時間を確認してください。',
      suggestedValue: '長め',
    });
    const reviewId = reviewedPlan.reviews[0]!.id;

    expect(() => applyPlanReviewSuggestion(reviewedPlan, reviewId)).toThrow(
      '目標時間は1以上の整数で入力してください。',
    );

    const dismissedPlan = dismissPlanReview(reviewedPlan, reviewId);
    expect(dismissedPlan.reviews[0]?.status).toBe('dismissed');
    expect(dismissedPlan.targetMinutes).toBe(plan.targetMinutes);
  });

  it('prevents stale suggestions from overwriting edits and acknowledges comments', () => {
    const reviewedPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'theme',
      drillId: null,
      comment: 'テーマ案です。',
      suggestedValue: '前進を意識したパス',
    });
    const reviewId = reviewedPlan.reviews[0]!.id;
    const editedPlan = { ...reviewedPlan, theme: '作成者が更新したテーマ' };

    expect(() => applyPlanReviewSuggestion(editedPlan, reviewId)).toThrow(
      'レビュー作成後に対象項目が変更されています。',
    );
    expect(editedPlan.reviews[0]?.status).toBe('open');

    const commentOnlyPlan = addPlanReview(plan, {
      reviewerName: 'コーチ',
      targetField: 'theme',
      drillId: null,
      comment: '内容を確認しました。',
      suggestedValue: null,
    });
    const acknowledgedPlan = acknowledgePlanReview(
      commentOnlyPlan,
      commentOnlyPlan.reviews[0]!.id,
    );
    expect(acknowledgedPlan.reviews[0]?.status).toBe('acknowledged');
  });
});
