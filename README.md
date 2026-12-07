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
- 当日の天候・気温・風、学年別人数の記録
- 練習ごとの人数、コートサイズ、用具、進行、ルール、指導ポイント、発展・簡易化の記録
- セッション時間の合計と目標時間との差分計算
- A4縦の指導案プレビューとブラウザー印刷（PDF保存）
- 指導案のレビューコメントと、明示的に適用できる修正提案（試作）
- Zodによる入力・保存データの検証
- ESLint、TypeScript strict、Vitestの検証環境
- 静的アセットをプリキャッシュするPWA設定

指導案とレビューは現在のブラウザーのlocalStorageに保存され、他の端末やユーザーとは同期されません。レビュー担当者名は手入力で、本人確認やチーム権限はありません。ブラウザーデータを消去すると指導案・レビューも失われるため、重要なデータの唯一の保存先としては使用しないでください。A4印刷はブラウザーの印刷機能を使い、PDF保存を選ぶ方式です。専用PDF生成、図解エディタ、練習メニューライブラリ、Supabase接続、認証、実際のチーム共有、オフライン同期は未実装です。Phaseごとの計画と状況は[docs/development-roadmap.md](./docs/development-roadmap.md)を参照してください。

サーバー公開を見据えたSupabaseのDB・ユーザー権限・RLS・Storage設計案は[docs/database-design.md](./docs/database-design.md)にあります。設計段階であり、Supabase接続・マイグレーション・本番公開はまだ行っていません。