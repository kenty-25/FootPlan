import {
  calculateTotalMinutes,
  calculateTimeDifference,
  formatPlanDate,
} from '../planUtils';
import type { PlanDraft } from '../types';

interface PlanPreviewProps {
  plan: PlanDraft;
  onEdit: () => void;
  onBack: () => void;
}

function PlanPreview({ plan, onEdit, onBack }: PlanPreviewProps) {
  const totalMinutes = calculateTotalMinutes(plan.drills);
  const difference = calculateTimeDifference(plan.drills, plan.targetMinutes);

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71877d]">
            指導案プレビュー
          </p>
          <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight">
            {plan.title}
          </h1>
          <p className="mt-2 text-sm text-[#71877d]">{formatPlanDate(plan.date)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="min-h-12 rounded-xl border border-[#cbd7c8] px-4 py-2 font-semibold text-[#264b3e] hover:bg-white"
            onClick={onBack}
            type="button"
          >
            一覧へ戻る
          </button>
          <button
            className="min-h-12 rounded-xl bg-[#174b3c] px-4 py-2 font-semibold text-white hover:bg-[#103b30]"
            onClick={onEdit}
            type="button"
          >
            編集
          </button>
        </div>
      </div>

      <section className="mt-7 rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">基本情報</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-[#71877d]">チーム名</dt>
            <dd className="mt-1 font-medium">{plan.teamName || '未設定'}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#71877d]">対象カテゴリー</dt>
            <dd className="mt-1 font-medium">{plan.category}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#71877d]">指導テーマ</dt>
            <dd className="mt-1 font-medium">{plan.theme || '未設定'}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#71877d]">対象人数</dt>
            <dd className="mt-1 font-medium">
              {plan.participantCount == null
                ? '未設定'
                : `${plan.participantCount}人`}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[#71877d]">会場</dt>
            <dd className="mt-1 font-medium">{plan.venue || '未設定'}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#71877d]">指導者</dt>
            <dd className="mt-1 font-medium">{plan.coach || '未設定'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-[#71877d]">指導目的</dt>
            <dd className="mt-1 whitespace-pre-wrap font-medium">
              {plan.objective || '未設定'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-5 rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">練習の流れ</h2>
          <p className="font-semibold text-[#264b3e]">
            合計 {totalMinutes} 分 / 目標 {plan.targetMinutes} 分
            {' · '}
            {difference === 0
              ? '目標時間どおり'
              : `${Math.abs(difference)}分 ${difference > 0 ? '超過' : '不足'}`}
          </p>
        </div>
        {plan.drills.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#f3f6f2] px-4 py-5 text-sm text-[#71877d]">
            練習メニューはまだ登録されていません。
          </p>
        ) : (
          <ol className="mt-5 divide-y divide-[#e7ece4]">
            {plan.drills.map((drill, index) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                key={drill.id}
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#edf3e9] text-sm font-semibold text-[#56734c]">
                    {index + 1}
                  </span>
                  <h3 className="pt-1 font-medium">{drill.name}</h3>
                </div>
                <span className="font-semibold text-[#456257]">
                  {drill.durationMinutes} 分
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {plan.notes && (
        <section className="mt-5 rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold">備考</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-[#456257]">
            {plan.notes}
          </p>
        </section>
      )}
    </main>
  );
}

export default PlanPreview;
