import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { loadPlans } from '../features/plan-builder/services/planStorage';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App', () => {
  it('creates, previews, edits, reloads, and deletes a plan', async () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '指導案を作成' }));
    fireEvent.change(screen.getByLabelText(/指導案タイトル/), {
      target: { value: '週末のトレーニング' },
    });
    fireEvent.change(screen.getByLabelText('目標練習時間（分）'), {
      target: { value: '60' },
    });
    fireEvent.click(screen.getByRole('button', { name: '練習メニューを追加' }));
    fireEvent.change(screen.getByLabelText('練習メニュー 1'), {
      target: { value: 'パス練習' },
    });
    fireEvent.change(screen.getByLabelText('時間（分）'), {
      target: { value: '50' },
    });
    fireEvent.change(screen.getByLabelText('学年別人数'), {
      target: { value: 'U-10 12名、U-12 14名' },
    });
    fireEvent.change(screen.getByLabelText('天候'), {
      target: { value: '晴れ' },
    });
    fireEvent.change(screen.getByLabelText('気温（℃）'), {
      target: { value: '22' },
    });
    fireEvent.change(screen.getByLabelText('風・風向'), {
      target: { value: '弱い北風' },
    });
    fireEvent.change(screen.getByLabelText('練習人数・構成'), {
      target: { value: '4対2、12名' },
    });
    fireEvent.change(screen.getByLabelText('コートサイズ'), {
      target: { value: '20m × 30m' },
    });
    fireEvent.change(screen.getByLabelText('使用用具'), {
      target: { value: 'ボール、マーカー' },
    });
    fireEvent.change(screen.getByLabelText('練習内容・進行方法'), {
      target: { value: 'ボールを保持して前進する' },
    });
    fireEvent.change(screen.getByLabelText('ルール'), {
      target: { value: 'パスを5本つなぐ' },
    });
    fireEvent.change(screen.getByLabelText('指導ポイント・留意点'), {
      target: { value: '周囲を見てからボールを受ける' },
    });
    expect(screen.getByText('10分 不足')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存する' }));
    expect(
      await screen.findByRole('heading', { name: '週末のトレーニング' }),
    ).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(
      'このブラウザーに保存しました',
    );

    fireEvent.click(screen.getByRole('button', { name: 'プレビュー' }));
    expect(screen.getByRole('heading', { name: 'トレーニング計画' })).toBeTruthy();
    expect(screen.getByText('パス練習')).toBeTruthy();
    expect(screen.getByText('晴れ')).toBeTruthy();
    expect(screen.getByText('22℃')).toBeTruthy();
    expect(screen.getByText('20m × 30m')).toBeTruthy();
    expect(screen.getByText('パスを5本つなぐ')).toBeTruthy();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    fireEvent.click(screen.getByRole('button', { name: '印刷 / PDF保存' }));
    expect(printSpy).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: '編集' }));
    fireEvent.change(screen.getByLabelText(/指導案タイトル/), {
      target: { value: '更新したトレーニング' },
    });
    fireEvent.click(screen.getByRole('button', { name: '保存する' }));
    expect(
      await screen.findByRole('heading', { name: '更新したトレーニング' }),
    ).toBeTruthy();

    unmount();
    render(<App />);
    expect(
      screen.getByRole('heading', { name: '更新したトレーニング' }),
    ).toBeTruthy();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: '削除' }));
    expect(
      await screen.findByRole('heading', { name: 'まだ指導案はありません' }),
    ).toBeTruthy();
  });

  it('shows a load error instead of silently displaying an empty dashboard', () => {
    window.localStorage.setItem('footplan.plans.v1', '{invalid');
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '保存データを読み込めません' }),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: '再読み込み' })).toBeTruthy();
  });

  it('does not save a plan without a title', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^指導案を作成$/ }));
    fireEvent.click(screen.getByRole('button', { name: '保存する' }));

    expect(
      await screen.findByText('指導案タイトルを入力してください。'),
    ).toBeTruthy();
    expect(window.localStorage.getItem('footplan.plans.v1')).toBeNull();
  });

  it('records a review suggestion and applies it only after confirmation', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^指導案を作成$/ }));
    fireEvent.change(screen.getByLabelText(/指導案タイトル/), {
      target: { value: 'チーム練習計画' },
    });
    fireEvent.click(screen.getByRole('button', { name: '保存する' }));
    await screen.findByRole('heading', { name: 'チーム練習計画' });

    fireEvent.click(screen.getByRole('button', { name: 'プレビュー' }));
    fireEvent.change(screen.getByLabelText('レビュー担当者名'), {
      target: { value: 'コーチA' },
    });
    fireEvent.change(screen.getByLabelText('コメント・修正理由'), {
      target: { value: 'テーマをもう少し具体的にします。' },
    });
    fireEvent.change(screen.getByLabelText('修正提案（任意）'), {
      target: { value: '前進を意識したパス' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'レビューを保存' }));

    expect(screen.getByText('テーマをもう少し具体的にします。')).toBeTruthy();
    expect(screen.getByText('未対応')).toBeTruthy();
    expect(screen.getByText('チーム共有は未接続')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '提案を反映' }));
    expect(screen.getByText('反映済み')).toBeTruthy();
    expect(screen.getAllByText('前進を意識したパス').length).toBeGreaterThan(0);
    expect(loadPlans()[0]?.theme).toBe('前進を意識したパス');
    expect(loadPlans()[0]?.reviews[0]?.status).toBe('applied');

    fireEvent.click(screen.getByRole('button', { name: '一覧へ戻る' }));
    expect(screen.getByRole('heading', { name: 'チーム練習計画' })).toBeTruthy();
    expect(screen.queryByText('要確認のレビュー：1件')).toBeNull();
  });
});
