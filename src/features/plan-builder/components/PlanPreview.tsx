import {
  calculateTotalMinutes,
  calculateTimeDifference,
  formatPlanDate,
} from '../planUtils';
import PlanReviewPanel from './PlanReviewPanel';
import type { PlanDraft } from '../types';
import type { Plan } from '../types';

interface PlanPreviewProps {
  plan: PlanDraft;
  onEdit: () => void;
  onBack: () => void;
  onPersistReview: (plan: Plan) => boolean;
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#71877d]">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#17352d]">
        {value || '—'}
      </dd>
    </div>
  );
}

function DrillDetail({ label, value }: { label: string; value: string }) {
  if (!value) {
    return null;
  }

  return (
    <div className="drill-detail">
      <h4 className="text-xs font-bold tracking-wide text-[#456257]">{label}</h4>
      <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#17352d]">
        {value}
      </p>
    </div>
  );
}

function PlanPreview({
  plan,
  onEdit,
  onBack,
  onPersistReview,
}: PlanPreviewProps) {
  const totalMinutes = calculateTotalMinutes(plan.drills);
  const difference = calculateTimeDifference(plan.drills, plan.targetMinutes);

  return (
    <main className="plan-preview mx-auto w-full max-w-5xl px-4 pb-12 pt-6 sm:px-8 sm:pt-10">
      <div className="print-hidden flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71877d]">
            指導案プレビュー
          </p>
          <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight">
            {plan.title}
          </h1>
          <p className="mt-2 text-sm text-[#71877d]">
            A4縦で印刷、またはPDFとして保存できます。
          </p>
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
            className="min-h-12 rounded-xl border border-[#cbd7c8] px-4 py-2 font-semibold text-[#264b3e] hover:bg-white"
            onClick={onEdit}
            type="button"
          >
            編集
          </button>
          <button
            className="min-h-12 rounded-xl bg-[#174b3c] px-4 py-2 font-semibold text-white hover:bg-[#103b30]"
            onClick={() => window.print()}
            type="button"
          >
            印刷 / PDF保存
          </button>
        </div>
      </div>

      <article className="plan-sheet mt-6 rounded-xl border border-[#d6dfd4] bg-white p-5 shadow-sm sm:p-8">
        <header className="border-b-2 border-[#17352d] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#567066]">
            <span>FootPlan · Training Plan</span>
            <span>{formatPlanDate(plan.date)}</span>
          </div>
          <h2 className="mt-3 break-words text-2xl font-bold tracking-tight text-[#17352d] sm:text-3xl">
            {plan.title}
          </h2>
          {plan.theme && (
            <p className="mt-2 text-sm font-semibold text-[#456257]">
              指導テーマ：{plan.theme}
            </p>
          )}
        </header>

        <section className="plan-section border-b border-[#cbd7c8] py-4">
          <h3 className="text-sm font-bold tracking-wide text-[#17352d]">
            実施情報
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4">
            <InfoBlock label="チーム" value={plan.teamName} />
            <InfoBlock label="カテゴリー" value={plan.category} />
            <InfoBlock
              label="参加人数"
              value={
                plan.participantCount == null
                  ? ''
                  : `${plan.participantCount}名`
              }
            />
            <InfoBlock label="学年別人数" value={plan.participantBreakdown} />
            <InfoBlock label="会場" value={plan.venue} />
            <InfoBlock label="指導者" value={plan.coach} />
            <InfoBlock label="天候" value={plan.weather} />
            <InfoBlock
              label="気温"
              value={plan.temperatureC === null ? '' : `${plan.temperatureC}℃`}
            />
            <InfoBlock label="風・風向" value={plan.wind} />
            <InfoBlock
              label="練習時間"
              value={`${totalMinutes}分 / 目標 ${plan.targetMinutes}分`}
            />
          </dl>
          {plan.objective && (
            <div className="mt-4 border-t border-dashed border-[#d6dfd4] pt-3">
              <h4 className="text-xs font-bold tracking-wide text-[#456257]">
                指導目的
              </h4>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#17352d]">
                {plan.objective}
              </p>
            </div>
          )}
        </section>

        <section className="plan-section plan-training py-4">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#17352d] pb-2">
            <div>
              <h3 className="text-lg font-bold text-[#17352d]">トレーニング計画</h3>
              <p className="text-xs text-[#71877d]">内容・準備・ルール・指導のポイント</p>
            </div>
            <p className="text-sm font-bold text-[#264b3e]">
              合計 {totalMinutes}分
              <span className="ml-2 text-xs font-medium text-[#71877d]">
                （目標との差：{difference === 0 ? '0分' : `${difference > 0 ? '+' : ''}${difference}分`}）
              </span>
            </p>
          </div>

          {plan.drills.length === 0 ? (
            <p className="mt-4 border border-dashed border-[#cbd7c8] px-4 py-6 text-center text-sm text-[#71877d]">
              練習メニューはまだ登録されていません。
            </p>
          ) : (
            <ol className="mt-3 space-y-3">
              {plan.drills.map((drill, index) => (
                <li className="drill-card border border-[#9eaaa2]" key={drill.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9eaaa2] bg-[#f3f6f2] px-3 py-2">
                    <h4 className="font-bold text-[#17352d]">
                      <span className="mr-2 text-xs font-semibold text-[#71877d]">
                        {index === 0 ? 'W-UP' : `TR${index}`}
                      </span>
                      {drill.name}
                    </h4>
                    <span className="text-sm font-bold">{drill.durationMinutes}分</span>
                  </div>
                  <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
                    <div className="border-b border-[#cbd7c8] p-3 md:border-b-0 md:border-r">
                      <p className="text-xs font-bold text-[#456257]">オーガナイズ・図解</p>
                      <div className="drill-diagram-space mt-2 flex min-h-32 items-center justify-center border border-dashed border-[#b8c5bb] px-3 py-2 text-center">
                        {drill.diagramNotes ? (
                          <p className="whitespace-pre-wrap text-xs leading-5 text-[#456257]">
                            {drill.diagramNotes}
                          </p>
                        ) : (
                          <span className="text-xs text-[#87958c]">
                            手書き用図解スペース
                          </span>
                        )}
                      </div>
                      <dl className="mt-3 grid grid-cols-2 gap-3">
                        <InfoBlock label="人数・構成" value={drill.participants} />
                        <InfoBlock label="コートサイズ" value={drill.courtSize} />
                        <div className="col-span-2">
                          <InfoBlock label="使用用具" value={drill.equipment} />
                        </div>
                      </dl>
                    </div>
                    <div className="grid content-start gap-3 p-3 sm:grid-cols-2">
                      <DrillDetail label="準備・配置" value={drill.organization} />
                      <DrillDetail label="練習内容・進行" value={drill.content} />
                      <DrillDetail label="ルール" value={drill.rules} />
                      <DrillDetail label="指導ポイント・留意点" value={drill.coachingPoints} />
                      <DrillDetail label="発展（うまくいく場合）" value={drill.progression} />
                      <DrillDetail label="調整（難しい場合）" value={drill.simplification} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="plan-section border-t border-[#cbd7c8] pt-3">
          <h3 className="text-xs font-bold tracking-wide text-[#456257]">
            振り返り・メモ
          </h3>
          {plan.notes ? (
            <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#17352d]">
              {plan.notes}
            </p>
          ) : (
            <div className="reflection-space mt-2 min-h-10 border-b border-dotted border-[#b8c5bb]" />
          )}
        </section>
      </article>

      <div className="print-hidden">
        <PlanReviewPanel onPersist={onPersistReview} plan={plan} />
      </div>
    </main>
  );
}

export default PlanPreview;
