import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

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
    expect(screen.getByText('10分 不足')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '保存する' }));
    expect(
      await screen.findByRole('heading', { name: '週末のトレーニング' }),
    ).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(
      'このブラウザーに保存しました',
    );

    fireEvent.click(screen.getByRole('button', { name: 'プレビュー' }));
    expect(screen.getByRole('heading', { name: '練習の流れ' })).toBeTruthy();
    expect(screen.getByText('パス練習')).toBeTruthy();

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
});
