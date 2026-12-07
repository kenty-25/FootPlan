import { useState } from 'react';
import PlanDashboard from '../features/plan-builder/components/PlanDashboard';
import PlanEditor from '../features/plan-builder/components/PlanEditor';
import PlanPreview from '../features/plan-builder/components/PlanPreview';
import { deletePlan, loadPlans, savePlan } from '../features/plan-builder/services/planStorage';
import { createBlankPlan } from '../features/plan-builder/planUtils';
import {
  planSchema,
  type Plan,
  type PlanDraft,
} from '../features/plan-builder/types';

type Screen = 'dashboard' | 'editor' | 'preview';
type EditorMode = 'create' | 'edit';

interface StorageState {
  plans: Plan[] | null;
  error: string | null;
}

function readStorageState(): StorageState {
  try {
    return { plans: loadPlans(), error: null };
  } catch (error) {
    return {
      plans: null,
      error:
        error instanceof Error
          ? error.message
          : '保存済みの指導案を読み込めませんでした。',
    };
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : '指導案の操作に失敗しました。もう一度お試しください。';
}

function App() {
  const [storage, setStorage] = useState<StorageState>(readStorageState);
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [editorMode, setEditorMode] = useState<EditorMode>('create');
  const [activePlan, setActivePlan] = useState<PlanDraft | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function startCreate() {
    setActivePlan(createBlankPlan());
    setEditorMode('create');
    setNotice(null);
    setScreen('editor');
  }

  function startEdit(plan: Plan) {
    setActivePlan(plan);
    setEditorMode('edit');
    setNotice(null);
    setScreen('editor');
  }

  function handleSave(plan: PlanDraft) {
    try {
      const validatedPlan = planSchema.safeParse({
        ...plan,
        participantCount: plan.participantCount ?? null,
      });
      if (!validatedPlan.success) {
        throw new Error('入力内容を確認してから保存してください。', {
          cause: validatedPlan.error,
        });
      }

      const plans = savePlan(validatedPlan.data);
      setStorage({ plans, error: null });
      setActivePlan(validatedPlan.data);
      setEditorMode('edit');
      setNotice('指導案をこのブラウザーに保存しました。');
      setScreen('dashboard');
    } catch (error) {
      setStorage((current) => ({ ...current, error: errorMessage(error) }));
    }
  }

  function handleDelete(plan: Plan) {
    if (!window.confirm(`「${plan.title}」を削除しますか？`)) {
      return;
    }

    try {
      const plans = deletePlan(plan.id);
      setStorage({ plans, error: null });
      setNotice('指導案を削除しました。');
      if (activePlan?.id === plan.id) {
        setActivePlan(null);
        setScreen('dashboard');
      }
    } catch (error) {
      setStorage((current) => ({ ...current, error: errorMessage(error) }));
    }
  }

  function persistReviewUpdate(plan: Plan): boolean {
    try {
      const plans = savePlan(plan);
      setStorage({ plans, error: null });
      setActivePlan(plan);
      setNotice('レビュー内容をこのブラウザーに保存しました。');
      return true;
    } catch (error) {
      setStorage((current) => ({ ...current, error: errorMessage(error) }));
      return false;
    }
  }

  function returnToDashboard() {
    setActivePlan(null);
    setNotice(null);
    setScreen('dashboard');
  }

  return (
    <div className="min-h-screen bg-[#f3f6f2] text-[#17352d]">
      <header className="print-hidden mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8 sm:py-7">
        <div className="flex items-center gap-3">
          <img alt="" className="size-10 rounded-xl" src="/icon.svg" />
          <span className="text-xl font-bold tracking-tight">FootPlan</span>
        </div>
        <span className="rounded-full border border-[#d6dfd4] bg-white/70 px-4 py-2 text-sm font-medium text-[#557066]">
          指導案作成
        </span>
      </header>

      {storage.plans === null ? (
        <main className="mx-auto w-full max-w-3xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
          <section className="rounded-2xl border border-[#f1c8c0] bg-white p-6">
            <h1 className="text-2xl font-semibold">保存データを読み込めません</h1>
            <p className="mt-3 leading-7 text-[#8e3029]" role="alert">
              {storage.error}
            </p>
            <button
              className="mt-6 min-h-12 rounded-xl bg-[#174b3c] px-5 py-3 font-semibold text-white hover:bg-[#103b30]"
              onClick={() => setStorage(readStorageState())}
              type="button"
            >
              再読み込み
            </button>
          </section>
        </main>
      ) : (
        <>
          {storage.error && screen !== 'editor' && (
            <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-4 px-5 sm:px-8">
              <p className="rounded-xl bg-[#fcf0ed] px-4 py-3 text-sm text-[#8e3029]" role="alert">
                {storage.error}
              </p>
              <button
                aria-label="エラーを閉じる"
                className="min-h-12 min-w-12 rounded-xl text-[#8e3029] hover:bg-[#fcf0ed]"
                onClick={() =>
                  setStorage((current) => ({ ...current, error: null }))
                }
                type="button"
              >
                ×
              </button>
            </div>
          )}
          {notice && (
            <p
              className="print-hidden mx-auto mt-4 w-full max-w-6xl px-5 text-sm font-medium text-[#315d3b] sm:px-8"
              role="status"
            >
              {notice}
            </p>
          )}
          {screen === 'dashboard' && (
            <PlanDashboard
              onCreate={startCreate}
              onDelete={handleDelete}
              onEdit={startEdit}
              onPreview={(plan) => {
                setActivePlan(plan);
                setNotice(null);
                setScreen('preview');
              }}
              plans={storage.plans}
            />
          )}
          {screen === 'editor' && activePlan && (
            <PlanEditor
              error={storage.error}
              isNew={editorMode === 'create'}
              onCancel={returnToDashboard}
              onSave={handleSave}
              plan={activePlan}
            />
          )}
          {screen === 'preview' && activePlan && (
            <PlanPreview
              onBack={returnToDashboard}
              onEdit={() => {
                setEditorMode('edit');
                setScreen('editor');
              }}
              onPersistReview={persistReviewUpdate}
              plan={activePlan}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
