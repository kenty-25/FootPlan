import { useMemo, useState } from 'react';
import {
  calculateTotalMinutes,
  formatPlanDate,
} from '../planUtils';
import type { Plan } from '../types';

interface PlanDashboardProps {
  plans: Plan[];
  onCreate: () => void;
  onEdit: (plan: Plan) => void;
  onPreview: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
}

function PlanDashboard({
  plans,
  onCreate,
  onEdit,
  onPreview,
  onDelete,
}: PlanDashboardProps) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase('ja');
  const filteredPlans = useMemo(
    () =>
      plans.filter((plan) =>
        [
          plan.title,
          plan.teamName,
          plan.category,
          plan.theme,
        ]
          .join(' ')
          .toLocaleLowerCase('ja')
          .includes(normalizedQuery),
      ),
    [normalizedQuery, plans],
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71877d]">
            指導案ダッシュボード
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            練習計画
          </h1>
          <p className="mt-2 text-sm text-[#71877d]">
            指導案はこのブラウザー内に保存されます。別の端末とは同期されません。
          </p>
        </div>
        <button
          className="min-h-12 rounded-xl bg-[#174b3c] px-5 py-3 font-semibold text-white transition hover:bg-[#103b30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b3c]"
          onClick={onCreate}
          type="button"
        >
          指導案を作成
        </button>
      </div>

      <div className="mt-8">
        <label className="mb-2 block text-sm font-medium" htmlFor="plan-search">
          指導案を検索
        </label>
        <input
          className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 text-base outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20 sm:max-w-lg"
          id="plan-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="タイトル、チーム、カテゴリー、テーマ"
          type="search"
          value={query}
        />
      </div>

      {plans.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-[#cbd7c8] bg-white/70 px-6 py-12 text-center">
          <h2 className="text-xl font-semibold">まだ指導案はありません</h2>
          <p className="mt-2 text-sm leading-6 text-[#71877d]">
            新しい指導案を作成すると、このブラウザーに保存されます。
          </p>
          <button
            className="mt-6 min-h-12 rounded-xl border border-[#174b3c] px-5 py-3 font-semibold text-[#174b3c] hover:bg-[#edf3e9]"
            onClick={onCreate}
            type="button"
          >
            最初の指導案を作成
          </button>
        </section>
      ) : filteredPlans.length === 0 ? (
        <p className="mt-8 rounded-2xl bg-white px-6 py-10 text-center text-[#71877d]">
          検索条件に一致する指導案はありません。
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredPlans.map((plan) => (
            <li
              className="rounded-2xl border border-[#e0e7dc] bg-white p-5 shadow-sm"
              key={plan.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-semibold">
                    {plan.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#71877d]">
                    {formatPlanDate(plan.date)}
                    {plan.teamName ? ` · ${plan.teamName}` : ''}
                    {` · ${plan.category}`}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#eef4e9] px-3 py-1 text-sm font-medium text-[#56734c]">
                  {plan.drills.length} メニュー
                </span>
              </div>
              {plan.theme && (
                <p className="mt-4 line-clamp-2 text-sm text-[#456257]">
                  テーマ：{plan.theme}
                </p>
              )}
              <p className="mt-3 text-sm font-medium text-[#456257]">
                合計 {calculateTotalMinutes(plan.drills)} 分
                {' / '}
                目標 {plan.targetMinutes} 分
              </p>
              {plan.reviews.some((review) => review.status === 'open') && (
                <p className="mt-2 text-sm font-semibold text-[#8a6518]">
                  要確認のレビュー：
                  {plan.reviews.filter((review) => review.status === 'open').length}件
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  className="min-h-12 rounded-xl bg-[#174b3c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103b30]"
                  onClick={() => onPreview(plan)}
                  type="button"
                >
                  プレビュー
                </button>
                <button
                  className="min-h-12 rounded-xl border border-[#cbd7c8] px-4 py-2 text-sm font-semibold text-[#264b3e] hover:bg-[#f3f6f2]"
                  onClick={() => onEdit(plan)}
                  type="button"
                >
                  編集
                </button>
                <button
                  className="min-h-12 rounded-xl px-4 py-2 text-sm font-semibold text-[#9b3b32] hover:bg-[#fcf0ed]"
                  onClick={() => onDelete(plan)}
                  type="button"
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default PlanDashboard;
