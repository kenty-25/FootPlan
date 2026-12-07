import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  calculateTimeDifference,
  calculateTotalMinutes,
  createBlankDrill,
  toPlanFormValues,
} from '../planUtils';
import {
  planFormSchema,
  type PlanDraft,
  type PlanFormOutput,
  type PlanFormValues,
} from '../types';

interface PlanEditorProps {
  plan: PlanDraft;
  error: string | null;
  isNew: boolean;
  onCancel: () => void;
  onSave: (plan: PlanDraft) => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1 text-sm text-[#a2372e]" role="alert">
      {message}
    </p>
  );
}

function PlanEditor({ plan, error, isNew, onCancel, onSave }: PlanEditorProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormValues, unknown, PlanFormOutput>({
    resolver: zodResolver(planFormSchema),
    defaultValues: toPlanFormValues(plan),
    mode: 'onSubmit',
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'drills',
  });
  const drills = useWatch({ control, name: 'drills' }) ?? [];
  const targetMinutes = useWatch({ control, name: 'targetMinutes' }) ?? 0;
  const totalMinutes = calculateTotalMinutes(drills);
  const difference = calculateTimeDifference(drills, targetMinutes);

  const submit = handleSubmit((values) => {
    onSave({
      ...plan,
      ...values,
      participantCount: values.participantCount ?? null,
      updatedAt: new Date().toISOString(),
    });
  });

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#71877d]">
            指導案ビルダー
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {isNew ? '指導案を作成' : '指導案を編集'}
          </h1>
        </div>
        <button
          className="min-h-12 rounded-xl border border-[#cbd7c8] px-4 py-2 font-semibold text-[#264b3e] hover:bg-white"
          onClick={onCancel}
          type="button"
        >
          キャンセル
        </button>
      </div>

      {error && (
        <p className="mt-5 rounded-xl bg-[#fcf0ed] px-4 py-3 text-sm text-[#8e3029]" role="alert">
          {error}
        </p>
      )}

      <form className="mt-7 space-y-8" onSubmit={submit}>
        <section className="rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold">基本情報</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-title">
                指導案タイトル <span aria-hidden="true" className="text-[#a2372e]">*</span>
              </label>
              <input
                aria-invalid={Boolean(errors.title)}
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-title"
                {...register('title')}
              />
              <FieldError message={errors.title?.message} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-date">
                実施日
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-date"
                type="date"
                {...register('date')}
              />
              <FieldError message={errors.date?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-team">
                チーム名
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-team"
                {...register('teamName')}
              />
              <FieldError message={errors.teamName?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-category">
                対象カテゴリー
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-category"
                {...register('category')}
              />
              <FieldError message={errors.category?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-participants">
                対象人数
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-participants"
                min="1"
                max="999"
                type="number"
                {...register('participantCount', {
                  setValueAs: (value: string) =>
                    value === '' ? undefined : Number(value),
                })}
              />
              <FieldError message={errors.participantCount?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-theme">
                指導テーマ
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-theme"
                {...register('theme')}
              />
              <FieldError message={errors.theme?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-venue">
                グラウンド・会場
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-venue"
                {...register('venue')}
              />
              <FieldError message={errors.venue?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-coach">
                指導者
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-coach"
                {...register('coach')}
              />
              <FieldError message={errors.coach?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-target-minutes">
                目標練習時間（分）
              </label>
              <input
                aria-invalid={Boolean(errors.targetMinutes)}
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-target-minutes"
                min="1"
                max="1440"
                type="number"
                {...register('targetMinutes', { valueAsNumber: true })}
              />
              <FieldError message={errors.targetMinutes?.message} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-objective">
                指導目的
              </label>
              <textarea
                className="min-h-28 w-full rounded-xl border border-[#d6dfd4] px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-objective"
                {...register('objective')}
              />
              <FieldError message={errors.objective?.message} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-notes">
                備考
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border border-[#d6dfd4] px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-notes"
                {...register('notes')}
              />
              <FieldError message={errors.notes?.message} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
          <div>
            <h2 className="text-xl font-semibold">当日の状況</h2>
            <p className="mt-1 text-sm text-[#71877d]">
              後から振り返れるよう、参加人数や天候も記録します。
            </p>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-participant-breakdown">
                学年別人数
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-participant-breakdown"
                placeholder="例：U-10 12名、U-12 14名"
                {...register('participantBreakdown')}
              />
              <FieldError message={errors.participantBreakdown?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-weather">
                天候
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-weather"
                placeholder="例：晴れ、くもり"
                {...register('weather')}
              />
              <FieldError message={errors.weather?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-temperature">
                気温（℃）
              </label>
              <input
                aria-invalid={Boolean(errors.temperatureC)}
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-temperature"
                max="60"
                min="-50"
                step="0.1"
                type="number"
                {...register('temperatureC', {
                  setValueAs: (value: string) =>
                    value === '' ? null : Number(value),
                })}
              />
              <FieldError message={errors.temperatureC?.message} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium" htmlFor="plan-wind">
                風・風向
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-[#d6dfd4] px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                id="plan-wind"
                placeholder="例：弱い北風"
                {...register('wind')}
              />
              <FieldError message={errors.wind?.message} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e0e7dc] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">練習セッション</h2>
              <p className="mt-1 text-sm text-[#71877d]">
                メニューと時間を登録すると、合計時間を自動計算します。
              </p>
            </div>
            <button
              className="min-h-12 rounded-xl border border-[#174b3c] px-4 py-2 font-semibold text-[#174b3c] hover:bg-[#edf3e9]"
              disabled={fields.length >= 30}
              onClick={() => append(createBlankDrill())}
              type="button"
            >
              練習メニューを追加
            </button>
          </div>

          {fields.length === 0 ? (
            <p className="mt-5 rounded-xl bg-[#f3f6f2] px-4 py-5 text-sm text-[#71877d]">
              まだメニューはありません。必要に応じて追加してください。
            </p>
          ) : (
            <ol className="mt-5 space-y-4">
              {fields.map((field, index) => (
                <li
                  className="grid gap-4 rounded-xl bg-[#f6f8f4] p-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end"
                  key={field.id}
                >
                  <input
                    type="hidden"
                    {...register(`drills.${index}.id` as const)}
                  />
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium"
                      htmlFor={`drill-name-${field.id}`}
                    >
                      練習メニュー {index + 1}
                    </label>
                    <input
                      aria-invalid={Boolean(errors.drills?.[index]?.name)}
                      className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                      id={`drill-name-${field.id}`}
                      {...register(`drills.${index}.name` as const)}
                    />
                    <FieldError message={errors.drills?.[index]?.name?.message} />
                  </div>
                  <div>
                    <label
                      className="mb-2 block text-sm font-medium"
                      htmlFor={`drill-duration-${field.id}`}
                    >
                      時間（分）
                    </label>
                    <input
                      aria-invalid={Boolean(
                        errors.drills?.[index]?.durationMinutes,
                      )}
                      className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                      id={`drill-duration-${field.id}`}
                      min="1"
                      max="1440"
                      type="number"
                      {...register(`drills.${index}.durationMinutes` as const, {
                        valueAsNumber: true,
                      })}
                    />
                    <FieldError
                      message={
                        errors.drills?.[index]?.durationMinutes?.message
                      }
                    />
                  </div>
                  <button
                    className="min-h-12 rounded-xl px-4 py-2 text-sm font-semibold text-[#9b3b32] hover:bg-[#fcf0ed]"
                    onClick={() => {
                      if (window.confirm('この練習メニューを削除しますか？')) {
                        remove(index);
                      }
                    }}
                    type="button"
                  >
                    メニューを削除
                  </button>
                  <div className="grid gap-4 border-t border-[#e0e7dc] pt-4 sm:col-span-3 sm:grid-cols-2">
                    <p className="text-sm font-semibold text-[#456257] sm:col-span-2">
                      練習条件・指導内容
                    </p>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-participants-${field.id}`}
                      >
                        練習人数・構成
                      </label>
                      <input
                        className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-participants-${field.id}`}
                        placeholder="例：4対2、12名"
                        {...register(`drills.${index}.participants` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-court-size-${field.id}`}
                      >
                        コートサイズ
                      </label>
                      <input
                        className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-court-size-${field.id}`}
                        placeholder="例：20m × 30m"
                        {...register(`drills.${index}.courtSize` as const)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-equipment-${field.id}`}
                      >
                        使用用具
                      </label>
                      <input
                        className="min-h-12 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-equipment-${field.id}`}
                        placeholder="例：ボール、マーカー、ミニゴール"
                        {...register(`drills.${index}.equipment` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-organization-${field.id}`}
                      >
                        オーガナイズ・準備
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-organization-${field.id}`}
                        {...register(`drills.${index}.organization` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-content-${field.id}`}
                      >
                        練習内容・進行方法
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-content-${field.id}`}
                        {...register(`drills.${index}.content` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-rules-${field.id}`}
                      >
                        ルール
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-rules-${field.id}`}
                        {...register(`drills.${index}.rules` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-coaching-points-${field.id}`}
                      >
                        指導ポイント・留意点
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-coaching-points-${field.id}`}
                        {...register(`drills.${index}.coachingPoints` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-progression-${field.id}`}
                      >
                        うまくいく場合の発展
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-progression-${field.id}`}
                        {...register(`drills.${index}.progression` as const)}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-simplification-${field.id}`}
                      >
                        難しい場合の調整
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-simplification-${field.id}`}
                        {...register(`drills.${index}.simplification` as const)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        className="mb-2 block text-sm font-medium"
                        htmlFor={`drill-diagram-notes-${field.id}`}
                      >
                        図解メモ（図に描く内容）
                      </label>
                      <textarea
                        className="min-h-20 w-full rounded-xl border border-[#d6dfd4] bg-white px-4 py-3 outline-none focus:border-[#527c63] focus:ring-2 focus:ring-[#527c63]/20"
                        id={`drill-diagram-notes-${field.id}`}
                        placeholder="配置や動きなど、図解時のメモ"
                        {...register(`drills.${index}.diagramNotes` as const)}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <FieldError message={errors.drills?.root?.message} />

          <div
            aria-live="polite"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#123d32] px-5 py-4 text-white"
          >
            <p className="font-semibold">
              合計 {totalMinutes} 分
              <span className="ml-2 text-sm font-normal text-white/75">
                / 目標 {targetMinutes} 分
              </span>
            </p>
            <p className="text-sm font-medium text-[#c8ed9c]">
              {difference === 0
                ? '目標時間どおり'
                : `${Math.abs(difference)}分 ${difference > 0 ? '超過' : '不足'}`}
            </p>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            className="min-h-12 min-w-36 rounded-xl bg-[#174b3c] px-6 py-3 font-semibold text-white hover:bg-[#103b30] disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            保存する
          </button>
        </div>
      </form>
    </main>
  );
}

export default PlanEditor;
