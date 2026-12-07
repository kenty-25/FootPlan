# FootPlan 開発ロードマップ

## 目的と前提

この文書は、`.github/copilot-instructions.md` の要件に基づく初回調査結果、Phase 0の計画・実施結果、Phase 1以降の実装状況、および本番公開に向けた設計課題を記録する。SupabaseのDBスキーマ変更は行っていない。

## 現状調査

調査時点：2026-12-07

### 初回調査時点の構成とGitの状態

- リポジトリのルートには `README.md` と `.github/copilot-instructions.md` がある。
- `README.md` の内容は見出し `# FootPlan` のみ。
- Gitの追跡対象は `README.md` のみで、初期コミットは `3458d63`。
- `.github/` は未追跡状態で、依頼により読み込んだ `copilot-instructions.md` が含まれる。既存の未追跡ファイルとして扱い、この計画作成では変更しない。
- `src/`、`docs/`、設定・テスト用ディレクトリなど、アプリケーション用の構成はまだ存在しない。

### 初回調査時点の依存関係・開発環境

- `package.json`、ロックファイル、TypeScript/Vite/Tailwind設定が見つからず、実際に導入済みのライブラリやバージョンはない。
- npm、pnpm、yarn等のパッケージマネージャーもリポジトリ内では確定していない。
- 指示書がReact、TypeScript、Vite等を目標技術としているが、既存導入済みの構成ではない。実装時に互換性を確認し、承認なしに別技術へ置き換えない。

### 初回調査時点の実装状況

- アプリケーション機能の実装は確認できない。ダッシュボード、指導案・練習メニュー管理、図解、印刷、共有、オフライン対応はいずれも未実装として扱う。
- Supabase接続、認証、ストレージ、DBマイグレーション、RLSポリシーは確認できない。
- 自動テスト、Lint、型チェック、ビルドの設定・実行結果も存在しない。
- 既存データや稼働中環境の有無は、このリポジトリだけからは確認できない。DB設計・SQL作成・接続設定に進む前に、利用するSupabaseプロジェクトや既存スキーマの有無を確認する。

## 提案する初期ディレクトリ構成

Phase 0で必要な最小構成から始め、機能の実装に合わせて拡張する。これは提案であり、この文書作成時点ではディレクトリを作成していない。

```text
src/
  app/
  components/
  features/
  hooks/
  lib/
  services/
  stores/
  types/
  utils/
  styles/
```

`features/` は指導案作成、練習メニュー、戦術ボード、印刷、共有などの機能単位で分割する。各機能の画面・コンポーネント・サービス・型・ユーティリティは、必要になった段階で追加する。テストの配置方法と追加ツールは、初期の実行環境・パッケージマネージャーを決める際に既存要件との整合を確認する。

## Phase 0 実装計画

以下は実装承認後の候補手順。各段階で既存状態を再確認し、必要なファイルだけを追加・変更する。

| 順序 | 作業 | 変更候補ファイル | 変更理由 |
| --- | --- | --- | --- |
| 1 | npmを採用し、互換性を確認したReact + TypeScript + Viteの基盤と起動・検証スクリプトを定義する | `package.json`、`package-lock.json` | 依存関係・再現可能なインストール方法・開発コマンドを明示する |
| 2 | ViteのエントリーポイントとTypeScript strict設定を作り、最小限のアプリ起動を可能にする | `index.html`、`vite.config.ts`、`tsconfig.json`、必要に応じて`tsconfig.app.json`、`src/main.tsx`、`src/app/`内の起動コンポーネント | ブラウザーで動くTypeScript/Reactアプリと型チェックの基準を用意する |
| 3 | 上記の提案構成のうち初期化に必要な範囲を作り、共通レイアウトの最小骨格を実装する | `src/app/`、`src/components/`、`src/styles/`、必要な`src/features/`配下のファイル | 機能追加の責務境界と画面の土台を用意する。未実装機能を実装済みのように見せる画面は作らない |
| 4 | 静的アセットのみをプリキャッシュするPWA対応の最小構成を追加する | `vite.config.ts`、`public/icon.svg` | ホーム画面追加とアプリシェルのキャッシュに向けた設定を行う。ユーザーデータのオフライン編集・同期は後続フェーズで設計する |
| 5 | Supabase接続の要否・対象プロジェクト・既存スキーマを確認し、接続設定の安全な境界を定める | 必要な場合のみ`src/lib/`または`src/services/`内の接続コード、`.env.example`、`.gitignore` | 認証情報をソース管理へ含めず、公開可能な環境変数のみをクライアント設定に使う。既存DBを確認せずテーブルやマイグレーションを作らない |
| 6 | 型チェック、Lint、テスト、ビルドの実行方法を確立し、最小基準を確認する | `package.json`、各ツール設定ファイル、必要に応じた最小テスト | Phase 0の基盤が再現可能に検証できることを確認する。採用ツールは依存関係決定後に確定する |
| 7 | READMEを実際に動作するコマンド・設定に合わせて更新する | `README.md` | セットアップと検証コマンドを利用者が再現できるようにし、未実装機能を明記する |

### セキュリティ・データ上の留意点

- 秘密鍵やSupabase Service Role Keyをクライアントコードや追跡対象ファイルに含めない。環境変数の例には値を記載しない。
- Supabase接続やスキーマ作成は、対象環境と既存DBの確認後に別途判断する。接続情報が未提供の場合、推測で本番接続やDB変更を行わない。
- PWAキャッシュに認証済みデータや機密情報を含めない設計を検討し、オフライン同期は後続フェーズの要件と併せて扱う。

## Phase 0 の完了確認

- React + TypeScript + Viteの開発環境を再現可能な手順で起動できる。
- TypeScript strict設定が有効で、型チェック・Lint・テスト・ビルドの各コマンドと結果が確認できる。
- 共通レイアウトの最小骨格があり、PC・タブレット幅で表示を確認できる。
- PWAの採用範囲とSupabase接続の有無が明示され、秘密情報を含まない。
- 変更したファイル、実行した検証、未実装・未確認事項が報告されている。

## Phase 0 実施結果

ユーザー承認後、以下を追加して基盤を構築した。

- npm、React 19、TypeScript 6 strict、Vite 8、Tailwind CSS 4、vite-plugin-pwa 2を採用。Node.jsは22.12.0以上を前提とする。
- `src/app/`に開発プレビューの共通レイアウトを作成。指導案の保存・編集など未実装の機能は画面上でも明記した。
- PWAマニフェストとSVGアイコンを追加し、ビルド時に静的ファイルのみをプリキャッシュする。ユーザーデータのオフライン保存・同期は含めていない。
- ESLintとVitestを追加し、READMEにセットアップ・検証手順を記載した。
- Supabaseプロジェクト情報や既存スキーマを確認できないため、Supabase接続、環境変数、DB変更、認証は追加していない。

### 実際に変更したファイルと理由

| ファイル | 変更理由 |
| --- | --- |
| `package.json`、`package-lock.json` | 依存関係、Node要件、再現可能なインストール、開発・検証コマンドを定義 |
| `.gitignore` | 依存物・ビルド成果物・環境変数ファイルを追跡対象から除外 |
| `index.html`、`vite.config.ts`、`tsconfig.json`、`eslint.config.js` | Vite、TypeScript strict、Tailwind、PWA、Lintの設定 |
| `public/icon.svg` | PWAアイコンとアプリ内ブランド表示 |
| `src/main.tsx`、`src/app/App.tsx`、`src/styles/index.css` | React起動、共通プレビュー画面、レスポンシブなスタイル |
| `src/app/App.test.tsx` | 開発プレビューと未実装表示のスモークテスト |
| `README.md` | セットアップ、検証方法、実装範囲と未対応事項を説明 |

### 検証結果

- `npm run typecheck`：成功
- `npm run lint`：成功
- `npm test`：成功（1ファイル、1テスト）
- `npm run build`：成功。PWA Service Workerとマニフェストを生成
- ローカル画面：HTTP 200。幅1024px、768px、375pxで横方向のオーバーフローなし
- `/manifest.webmanifest` と `/icon.svg`：HTTP 200
- `npm audit --omit=dev`：脆弱性0件

初回監査では、PWA生成時の`workbox-build`依存下にある`glob`と`minimatch`について中程度の警告が4件報告された。vite-plugin-pwaをダウングレードせず、`workbox-build`配下の`glob`のみを修正版`14.0.6`へ上書きした。APIの利用箇所（`globSync`）を確認し、クリーンインストールと本番ビルドを再実行した結果、`npm audit`は脆弱性0件となった。overrideは`package.json`と`package-lock.json`に記録している。

## Phase 1 実施結果

指導案の基本作成フローを実装した。

- ダッシュボードで指導案を一覧・検索し、作成・編集・プレビュー・削除できる。
- タイトル、実施日、チーム、カテゴリー、テーマ、目的、人数、目標時間、会場、指導者、備考を入力できる。
- 練習セッションを追加・削除し、各メニューの時間と合計時間、目標との差分を表示する。
- 入力値と読み込み時の保存データをZodで検証する。保存・読み込みに失敗した場合はエラーを表示し、破損データを空一覧として扱わない。
- 現段階の永続化先はブラウザー内のlocalStorage。端末間同期やSupabaseへの保存ではないことを画面とREADMEで明示する。

### Phase 1 の主な変更ファイルと理由

| ファイル | 変更理由 |
| --- | --- |
| `src/app/App.tsx` | ダッシュボード、編集、プレビューの画面状態と保存・削除フローを接続 |
| `src/features/plan-builder/types.ts` | 指導案・練習セッションの型とZodバリデーションを定義 |
| `src/features/plan-builder/planUtils.ts` | 空の編集ドラフト、時間計算、表示用日付を提供 |
| `src/features/plan-builder/services/planStorage.ts` | localStorageでの作成・読み込み・更新・削除とエラー通知 |
| `src/features/plan-builder/components/PlanDashboard.tsx` | 指導案一覧、検索、作成・編集・削除・プレビュー操作 |
| `src/features/plan-builder/components/PlanEditor.tsx` | 基本情報とセッションを入力・検証するフォーム |
| `src/features/plan-builder/components/PlanPreview.tsx` | 保存済み指導案の内容と時間計算を確認 |
| `src/features/plan-builder/**/*.test.ts`, `src/app/App.test.tsx` | 時間計算、保存データの検証、CRUDと画面フローを検証 |
| `package.json`, `package-lock.json` | React Hook Form・Zodを追加し、警告解消用overrideを固定 |
| `README.md` | Phase 1の使い方と端末内保存の制約を明記 |

### Phase 1 の検証結果

- `npm ci`：成功
- `npm run typecheck`：成功
- `npm run lint`：成功
- `npm test`：成功（3ファイル、13テスト）
- `npm run build`：成功。PWA Service Workerを生成
- `npm audit`：脆弱性0件
- ブラウザー確認：指導案一覧・作成フォームを表示し、幅1024px、768px、375pxで横方向のオーバーフローなし

## チームレビュー・添削UI（Supabase接続前の試作）

レビュー方式は「コメント・修正提案を記入し、作成者側が確認して適用する」とした。Supabase・認証・チーム権限は未設定のため、先行してデータモデルと同一ブラウザー内のUIを実装した。

- 指導案プレビューにレビュー担当者名、添削対象（基本情報または練習メニュー）、コメント、任意の修正提案を登録できる。
- 提案には変更前の値を記録し、「提案を反映」を明示的に押すまで指導案を変更しない。適用後もコメント・変更前の値・提案・状態を履歴として保持する。
- レビュー作成後に対象項目が編集されていた場合は古い提案の適用を拒否し、最新内容を確認するよう通知する。
- コメントのみは「確認済み」、提案は「反映」または「見送り」にでき、ダッシュボードでは未対応件数を表示する。
- 既存Phase 1データにレビュー配列がない場合、空配列として読み込むZodデフォルトを設け、保存データを壊さずに移行する。
- これは共有機能ではない。レビュー担当者名は手入力であり、端末間共有、本人確認、チーム権限、通知、同時編集制御、サーバー上の履歴は未実装。

## A4指導案・当日記録UI（参考記事を踏まえた改善）

参考：[サッカーの指導案テンプレート｜作成・管理に便利なフォーマット](https://note.com/pf_soccer_coach/n/naca18a307912)

記事の「A4で見返しやすく」「後から分からなくなる当日の状況も記録」「人数・コート・用具・ルール・留意点・うまくいかない場合の対応を書く」という考え方を、FootPlanの入力・プレビューに反映した。記事のテンプレート画像や文章を複製せず、FootPlan向けに独自の画面と印刷レイアウトを実装する。

- 当日の状況として学年別人数、天候、気温、風・風向を記録する。
- 各練習メニューに人数・構成、コートサイズ、用具、準備・配置、練習内容、ルール、指導ポイント、発展・簡易化、図解メモを記録する。
- プレビューをA4縦の印刷シート形式にし、各練習に手書き用図解スペースを設ける。印刷画面からブラウザーのPDF保存を利用できる。
- 既存のlocalStorageデータに追加項目がない場合は空値を補うZodデフォルトを設け、保存済みデータとの互換性を保つ。
- 図解スペースは印刷用の空欄であり、アプリ内で図を描く機能や専用PDF生成は未実装。

### A4指導案改善の変更ファイルと理由

| ファイル | 変更理由 |
| --- | --- |
| `src/features/plan-builder/types.ts` | 当日状況・練習詳細の型と検証、既存データ互換の既定値を追加 |
| `src/features/plan-builder/planUtils.ts` | 新項目の初期値とレビュー提案の適用先を追加 |
| `src/features/plan-builder/components/PlanEditor.tsx` | 当日状況と練習ごとの指導情報を入力できるようにする |
| `src/features/plan-builder/components/PlanPreview.tsx` | A4印刷向けの指導案シートとPDF保存導線を実装 |
| `src/features/plan-builder/components/PlanReviewPanel.tsx` | 新しい当日情報・練習詳細もレビュー対象にする |
| `src/styles/index.css`, `src/app/App.tsx` | A4印刷スタイルを追加し、印刷時に操作UIを隠す |
| `src/app/App.test.tsx`, `src/features/plan-builder/planUtils.test.ts`, `src/features/plan-builder/services/planStorage.test.ts` | 新項目の保存・表示、印刷導線、旧データの既定値、練習詳細の提案反映を検証 |
| `README.md` | 現在の記録項目とブラウザー印刷の対応範囲を説明 |

### レビュー機能の変更ファイルと理由

| ファイル | 変更理由 |
| --- | --- |
| `src/features/plan-builder/types.ts` | レビュー対象、コメント、提案、変更前の値、状態のデータ型・バリデーションを定義 |
| `src/features/plan-builder/planUtils.ts` | レビュー追加、提案適用、見送りの状態遷移と元の値の保持 |
| `src/features/plan-builder/components/PlanReviewPanel.tsx` | コメント・修正提案の入力、履歴表示、明示的な反映操作 |
| `src/features/plan-builder/components/PlanPreview.tsx` | 指導案プレビューにレビューUIを統合 |
| `src/features/plan-builder/components/PlanDashboard.tsx` | 未対応レビュー件数を表示 |
| `src/app/App.tsx` | レビュー変更を既存の保存処理に接続 |
| `src/app/App.test.tsx`, `src/features/plan-builder/planUtils.test.ts`, `src/features/plan-builder/services/planStorage.test.ts` | 提案適用・見送り・既存データ移行・画面フローを検証 |
| `README.md` | 試作の保存範囲と実チーム共有が未対応であることを説明 |

## サーバー公開・ユーザー管理に向けたDB/セキュリティ設計

完成後の複数チーム・複数ユーザー運用を見据え、Supabase Auth + PostgreSQL + Storageを前提にした設計案を[docs/database-design.md](./database-design.md)へ作成した。

- Authユーザーとプロフィール、チーム・メンバー・ロール、指導案・練習スナップショット、共有、コメント・修正提案、バージョン、印刷設定の関係を整理した。
- テーブル間の削除動作、論理削除、チーム境界の複合FK、RLS、Storageポリシー、Service Role Keyの取り扱い、PWAキャッシュの扱いを設計した。
- 未成年選手の個人情報を初期対象に含めず、学年別の集計人数のみを扱う方針を記載した。
- 現在のlocalStorageをサーバーへ移行する順序、権限テスト、本番公開前の確認項目を追加した。
- これは設計案であり、Supabaseへの接続、SQL作成・適用、アカウント管理画面、RLSポリシー、本番デプロイは未実装。既存プロジェクトや環境情報が未確認のため、実DBは変更していない。

## 未対応・次の判断事項

- Supabase接続・マイグレーションを進めるには、対象プロジェクトと既存スキーマ、ホスティング先、認証方式、招待ルール、データ保持期間を確定する必要がある。設計案は[docs/database-design.md](./database-design.md)を参照。
- localStorageの指導案をSupabaseへ移行・同期する機能は未実装。
- レビューのチーム共有、作成者/レビュアー権限、本人確認、通知、同時編集時の競合制御は未実装。
- 練習メニューライブラリとアプリ内の図解エディタは未実装。A4印刷はブラウザー機能を使い、専用PDF生成や細かなページ分割・テンプレート設定は未実装。
- オフライン編集、同期、競合検出は未実装。
- Japanese印刷テンプレートの最終調整には参照PDFの提供が必要。

Phase 0の基盤構築とPhase 1の指導案基本機能は完了。localStorageのデータはブラウザー消去で失われるため、重要なデータの唯一の保存先としては使用しないこと。次の機能フェーズは、ユーザーの指示と必要な環境情報に基づいて開始する。
