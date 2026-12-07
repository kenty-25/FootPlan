import { useState, type FormEvent } from 'react';
import {
  acknowledgePlanReview,
  addPlanReview,
  applyPlanReviewSuggestion,
  dismissPlanReview,
  isDrillReviewField,
  reviewTargetLabels,
} from '../planUtils';
import {
  planReviewInputSchema,
  reviewTargetFieldSchema,
  type Plan,
  type PlanDraft,
  type PlanReview,
  type ReviewTargetField,
} from '../types';

interface PlanReviewPanelProps {
  plan: PlanDraft;
  onPersist: (plan: Plan) => boolean;
}

function reviewStatusLabel(status: PlanReview['status']): string {
  switch (status) {
    case 'open':
      return '未対応';
    case 'applied':
      return '反映済み';
    case 'dismissed':
      return '見送り';
    case 'acknowledged':
      return '確認済み';
  }
}

function formatReviewDate(value: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function errorText(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'レビューを保存できませんでした。もう一度お試しください。';
}

function PlanReviewPanel({ plan, onPersist }: PlanReviewPanelProps) {
  const [reviewerName, setReviewerName] = useState('');
  const [targetField, setTargetField] =
    useState<ReviewTargetField>('theme');
  const [drillId, setDrillId] = useState('');
  const [comment, setComment] = useState('');
  const [suggestedValue, setSuggestedValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const result = planReviewInputSchema.safeParse({
      reviewerName,
      targetField,
      drillId: isDrillReviewField(targetField) ? drillId || null : null,
      comment,
      suggestedValue: suggestedValue.trim() || null,
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? '入力内容を確認してください。');
      return;
    }

    try {
      const updatedPlan = addPlanReview(plan, result.data);
      if (!onPersist(updatedPlan)) {
        return;
      }
      setComment('');
      setSuggestedValue('');
      setError(null);
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  function applySuggestion(reviewId: string) {
    setError(null);
    try {
      const updatedPlan = applyPlanReviewSuggestion(plan, reviewId);
      onPersist(updatedPlan);
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  function dismissSuggestion(reviewId: string) {
    setError(null);
    try {
      const updatedPlan = dismissPlanReview(plan, reviewId);
      onPersist(updatedPlan);
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  function acknowledgeComment(reviewId: string) {
    setError(null);
    try {
      const updatedPlan = acknowledgePlanReview(plan, reviewId);
      onPersist(updatedPlan);
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  return (
    <section
      aria-labelledby="plan-review-heading"
      className="mt-5 rounded-2xl border border-[#d7e3cf] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold" id="plan-review-heading">
            レビュー・添削
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71877d]">
            コメントや修正案を残し、内容を確認してから指導案に反映できます。
          </p>
        </div>
        <span className="rounded-full bg-[#fff4d8] px-3 py-1 text-xs font-semibold text-[#765b16]">
          チーム共有は未接続
        </span>
      </div>
      <p className="mt-4 rounded-xl bg-[#f7f8f3] px-4 py-3 text-sm leading-6 text-[#65786d]">
        現在は試作です。レビューはこのブラウザー内に保存され、担当者名は手入力です。チームメンバーとの共有や本人確認は、Supabase接続後に対応します。
      </p>

      <form className="mt-6 space-y-4" onSubmit={submitReview}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor="reviewer-name"
            >
              レビュー担当者名
            </label>
            <input
              autoComplete="name"
              className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
              id="reviewer-name"
              maxLength={100}
              onChange={(event) => setReviewerName(event.target.value)}
              value={reviewerName}
            />
          </div>
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor="review-target"
            >
              添削対象
            </label>
            <select
              className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
              id="review-target"
              onChange={(event) => {
                const result = reviewTargetFieldSchema.safeParse(
                  event.target.value,
                );
                if (result.success) {
                  setTargetField(result.data);
                  setDrillId('');
                }
              }}
              value={targetField}
            >
              {Object.entries(reviewTargetLabels).map(([field, label]) => (
                <option key={field} value={field}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isDrillReviewField(targetField) && (
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor="review-drill"
            >
              対象の練習メニュー
            </label>
            <select
              className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
              id="review-drill"
              onChange={(event) => setDrillId(event.target.value)}
              value={drillId}
            >
              <option value="">メニューを選択</option>
              {plan.drills.map((drill) => (
                <option key={drill.id} value={drill.id}>
                  {drill.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="review-comment"
          >
            コメント・修正理由
          </label>
          <textarea
            className="min-h-24 w-full rounded-xl border border-[#d6dfd4] px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
            id="review-comment"
            maxLength={2000}
            onChange={(event) => setComment(event.target.value)}
            value={comment}
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="review-suggestion"
          >
            修正提案（任意）
          </label>
          <textarea
            className="min-h-24 w-full rounded-xl border border-[#d6dfd4] px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
            id="review-suggestion"
            maxLength={2000}
            onChange={(event) => setSuggestedValue(event.target.value)}
            placeholder="具体的な修正案があれば入力してください"
            value={suggestedValue}
          />
        </div>

        {error && (
          <p className="rounded-xl bg-[#fcf0ed] px-4 py-3 text-sm text-[#8e3029]" role="alert">
            {error}
          </p>
        )}

        <button
          className="min-h-12 rounded-xl bg-[#174b3c] px-5 py-3 font-semibold text-white hover:bg-[#103b30]"
          type="submit"
        >
          レビューを保存
        </button>
      </form>

      <div className="mt-8 border-t border-[#e7ece4] pt-6">
        <h3 className="font-semibold">
          レビュー履歴
          <span className="ml-2 text-sm font-normal text-[#71877d]">
            {plan.reviews.length}件
          </span>
        </h3>
        {plan.reviews.length === 0 ? (
          <p className="mt-3 text-sm text-[#71877d]">
            まだレビューはありません。
          </p>
        ) : (
          <ol className="mt-4 space-y-4">
            {plan.reviews
              .slice()
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .map((review) => {
                const drill = review.drillId
                  ? plan.drills.find((item) => item.id === review.drillId)
                  : undefined;

                return (
                  <li
                    className="rounded-xl border border-[#e2e8df] bg-[#fbfcfa] p-4"
                    key={review.id}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">
                        {review.reviewerName}
                        <span className="ml-2 text-sm font-normal text-[#71877d]">
                          {reviewTargetLabels[review.targetField]}
                          {review.drillId
                            ? ` · ${drill?.name ?? '対象メニューなし'}`
                            : ''}
                        </span>
                      </p>
                      <span className="rounded-full bg-[#eef4e9] px-3 py-1 text-xs font-medium text-[#56734c]">
                        {reviewStatusLabel(review.status)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#71877d]">
                      {formatReviewDate(review.createdAt)}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#456257]">
                      {review.comment}
                    </p>
                    {review.suggestedValue !== null && (
                      <div className="mt-3 rounded-lg bg-[#edf3e9] p-3">
                        <dl className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <dt className="text-xs font-semibold text-[#71877d]">
                              変更前
                            </dt>
                            <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#456257]">
                              {review.originalValue || '（空欄）'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs font-semibold text-[#56734c]">
                              修正提案
                            </dt>
                            <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#264b3e]">
                              {review.suggestedValue || '（空欄）'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}
                    {review.status === 'open' && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {review.suggestedValue !== null && (
                          <button
                            className="min-h-12 rounded-xl bg-[#174b3c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103b30]"
                            onClick={() => applySuggestion(review.id)}
                            type="button"
                          >
                            提案を反映
                          </button>
                        )}
                        <button
                          className="min-h-12 rounded-xl border border-[#cbd7c8] px-4 py-2 text-sm font-semibold text-[#264b3e] hover:bg-[#f3f6f2]"
                          onClick={() =>
                            review.suggestedValue === null
                              ? acknowledgeComment(review.id)
                              : dismissSuggestion(review.id)
                          }
                          type="button"
                        >
                          {review.suggestedValue === null
                            ? '確認済みにする'
                            : '提案を見送る'}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
          </ol>
        )}
      </div>
    </section>
  );
}

export default PlanReviewPanel;
