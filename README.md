# FootPlan

サッカー指導者向けの練習計画作成PWAです。現在はPhase 1の指導案作成機能を実装しています。

## 必要環境

- Node.js 22.12.0以上
- npm

## セットアップ

```sh
npm ci
npm run dev
```

表示されたローカルURLをブラウザーで開いてください。

## 検証コマンド

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

本番ビルドのPWA動作を確認する場合は、ビルド後に `npm run preview` を実行してください。開発サーバーではService Workerを有効にしていません。

## 現在の実装範囲

- 指導案の作成、一覧、検索、編集、プレビュー、削除
- 指導案の基本情報と練習セッションの登録
- セッション時間の合計と目標時間との差分計算
- Zodによる入力・保存データの検証
- ESLint、TypeScript strict、Vitestの検証環境
- 静的アセットをプリキャッシュするPWA設定

指導案は現在のブラウザーのlocalStorageに保存され、他の端末やユーザーとは同期されません。ブラウザーデータを消去すると指導案も失われるため、重要なデータの唯一の保存先としては使用しないでください。Supabase接続、認証、オフライン同期、練習メニューライブラリ、図解、PDF出力、チーム共有は未実装です。Phaseごとの計画と状況は[docs/development-roadmap.md](./docs/development-roadmap.md)を参照してください。