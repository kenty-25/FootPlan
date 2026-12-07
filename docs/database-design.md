# FootPlan 本番運用向けデータベース・セキュリティ設計

## 文書の位置づけ

- 状態：設計案。Supabase接続、SQLマイグレーション、認証設定、サーバーへの公開はまだ行っていない。
- 前提：既存の技術方針に合わせ、Supabase Auth + PostgreSQL + Storageを利用する。React/Viteの画面は静的ホスティング可能な構成とし、ホスティング先は別途選定する。
- 現状：指導案とレビューの保存先はブラウザーのlocalStorage。現在の画面や試作データはサーバー共有されない。
- 実環境のDBに変更を加える前に、Supabaseプロジェクト、既存スキーマ、バックアップ状態を確認し、設計と削除動作の承認を得る。

## 1. 基本方針

1. Supabase Authの`auth.users`を認証の唯一の主体とし、独自のパスワードテーブルは作らない。
2. ユーザーが作るデータはチーム単位で所有する。ブラウザーにチームIDや作成者IDを指定させるだけで認可したことにせず、PostgreSQL RLSで毎回検証する。
3. クライアントに置くSupabase publishable/anon keyは公開値として扱い、RLSを必須にする。Service Role Keyはフロントエンド、PWAキャッシュ、Gitに含めない。
4. 他の指導者が作った指導案の編集は複製を基本とし、元データの無断上書きを避ける。
5. 練習ライブラリから指導案に追加するときは、練習内容を`plan_drills`にスナップショット保存する。ライブラリ側の編集・削除で過去の指導案を変えない。
6. 小中高年代の選手について、初期リリースでは学年別の集計人数のみを保存し、選手名・生年月日・連絡先・健康情報は収集しない。
7. すべての時刻は`timestamptz`（UTC保存）とし、画面で利用者のタイムゾーンに変換する。全主キーはUUIDとする。
8. SQLはバージョン管理したマイグレーションで適用し、Dashboard上の手作業だけで本番スキーマを変更しない。

## 2. 推奨する構成

```text
Browser / PWA
  ├─ Static hosting: React + Vite assets
  └─ Supabase client (publishable key)
       ├─ Supabase Auth
       ├─ PostgreSQL + RLS
       └─ Private Supabase Storage

Trusted server-side operations
  └─ Supabase Edge Functions / restricted RPC
       ├─ invitations and membership changes
       ├─ privileged notifications
       └─ storage cleanup / other operations requiring secrets
```

指導案の通常の読み書きはRLS付きPostgREST経由でよい。招待、管理者権限の変更、外部通知、秘密情報を必要とする処理のみEdge Function等に分離する。Edge Functionでも入力を検証し、呼び出し元の認証・チーム権限を確認する。

## 3. ユーザー・チーム権限

### 認証とプロフィール

- `auth.users`：Supabase Authが管理するログインID。アプリから直接更新しない。
- `profiles`：`id = auth.users.id`、表示名、アバター等の最小プロフィール。認証情報や秘密情報を重複保存しない。
- アカウント削除後もチームの指導案や履歴を保持する要件があるため、業務データの`created_by`は原則`ON DELETE SET NULL`とする。プロフィールはAuthユーザー削除とともに削除する。
- 初期運用は招待制を推奨し、メール確認・安全なパスワード再設定・認証試行のレート制限を有効にする。owner/adminにはMFAを推奨し、公開サインアップの要否は公開前に決定する。

### チーム内ロール

`team_members`にチームとユーザーの所属、ロール、状態を保持する。同一ユーザーの同一チーム所属は1件に制約する。

| ロール | できること |
| --- | --- |
| `owner` | チーム設定、メンバー・ロール管理、全指導案管理。チームに最低1人必要 |
| `admin` | メンバー管理、チーム内データ管理 |
| `coach` | チーム指導案・練習ライブラリの作成と、自分が編集権を持つデータの更新 |
| `reviewer` | 閲覧可能な指導案へのコメント・修正提案。元指導案を直接編集しない |
| `viewer` | 閲覧のみ |

`team_invitations`で招待先、付与予定ロール、招待者、有効期限、受諾状態を管理する。招待トークンそのものは保存せずハッシュを保持する。招待・ロール変更はEdge Functionまたは制限したRPC経由とし、クライアントから自分自身を`owner`/`admin`にできないようにする。最後の`owner`を削除・降格できない制約もサーバー側で確認する。

## 4. テーブル案

### 本番共有の最小構成

| テーブル | 主なカラム・役割 |
| --- | --- |
| `profiles` | `id`（Auth FK）、`display_name`、`avatar_path`、`created_at`、`updated_at` |
| `teams` | `id`、`name`、`created_by`、`status`、日時。削除ではなくアーカイブを基本にする |
| `team_members` | `team_id`、`user_id`、`role`、`status`、`joined_at`。`UNIQUE(team_id,user_id)` |
| `team_invitations` | `team_id`、正規化した招待先メール、`role`、`token_hash`、`expires_at`、`accepted_at` |
| `plans` | `id`、`team_id`、`created_by`、`title`、`practice_date`、`category_label`、`theme`、`objective`、`target_minutes`、`venue`、`coach_label`、天候・気温・風、`status`、`visibility`、`content_version`、日時 |
| `plan_participant_counts` | `team_id`、`plan_id`、`category_label`、`participant_count`。学年別人数を集計可能な形で管理 |
| `plan_drills` | `team_id`、`plan_id`、任意の`library_drill_id`、`position`、練習名・時間・人数・コート・用具・進行・ルール・指導点・発展・簡易化・図解JSONのスナップショット |
| `plan_shares` | `team_id`、`plan_id`、`user_id`、`permission`（初期は`view`/`comment`）。指定メンバー公開用 |
| `plan_comments` | `team_id`、`plan_id`、任意の`plan_drill_id`、`field_key`、本文、投稿者、解決状態、日時 |
| `plan_suggestions` | `team_id`、`plan_id`、任意の`plan_drill_id`、許可された`field_key`、`original_value`/`suggested_value`（JSONB）、状態、提案者、対応者、日時 |
| `plan_versions` | `team_id`、`plan_id`、単調増加する版番号、変更者、変更理由、読み取り専用の内容スナップショット、作成日時 |
| `print_templates` | `team_id`、名称、テンプレート種別、用紙・向き・図解サイズ・表示設定、`layout_json`、既定フラグ、日時 |

`participantBreakdown`は現在自由記述だが、サーバー保存時は`plan_participant_counts`のようにカテゴリーと人数を分ける設計を推奨する。その場合、クラウド同期実装前に入力UIを行追加式へ変更し、既存の自由記述を無理に自動分割しない。

### 後続機能で追加するテーブル

| テーブル | 利用目的 |
| --- | --- |
| `drill_library` | チーム内で再利用する練習メニューの原本。指導案側には常にスナップショットを保持 |
| `drill_categories` | チームごとのカテゴリー辞書 |
| `favorites` | ユーザーごとの練習メニューお気に入り |
| `attachments` | Storageオブジェクトのチーム・指導案との関連とメタデータ |
| `practice_records` | 実施日、実施結果、振り返り |
| `notifications` | アプリ内通知。通知本文に不要な個人情報を含めない |

図解JSONはバージョン番号付きの編集可能データとして扱い、画像だけに依存しない。外部から受け取ったSVGをそのままインライン表示しない。

## 5. 主な関連と削除動作

```text
auth.users 1─1 profiles
auth.users 1─N team_members N─1 teams
teams 1─N plans
plans 1─N plan_participant_counts
plans 1─N plan_drills
plans 1─N plan_shares
plans 1─N plan_comments
plans 1─N plan_suggestions
plans 1─N plan_versions
teams 1─N print_templates
drill_library 1─N plan_drills (optional source link; content is snapshotted)
```

- 通常の「削除」操作は`plans.status = 'archived'`等の論理削除とし、履歴と参照整合性を保つ。
- 指導案を物理削除する保守操作では、`plan_participant_counts`、`plan_drills`、`plan_shares`、コメント、提案、バージョンの順に同一トランザクションで削除する。StorageオブジェクトはDB FKだけでは消えないため、削除キューまたはEdge Functionで削除し、失敗時に再試行できるようにする。
- チームは通常アーカイブする。物理削除はエクスポート・保持期間・関連Storage確認後に管理者が行う。即時のチーム一括カスケード削除は提供しない。
- 練習ライブラリ原本の削除は`plan_drills.library_drill_id`のみ`SET NULL`にし、指導案に保存したスナップショットは残す。
- メンバーの脱退・削除で、その人が作成したチーム指導案や監査用履歴を削除しない。所属行を無効化し、作成者参照は必要に応じてNULLにする。
- `team_id`を持つ子テーブル間のFKは可能な箇所で複合FK（例：`(team_id, plan_id)`）にし、別チームのIDを組み合わせた誤参照も拒否する。

## 6. RLS・認可ルール

すべてのユーザー・チームデータテーブルとStorageバケットでRLSを有効化し、初期状態を拒否にする。認証済みというだけで全チームデータを読めるポリシーは作らない。

| データ | 読み取り | 作成・更新 |
| --- | --- | --- |
| チーム | 有効な所属メンバー | owner/adminのみ設定更新 |
| メンバー | 自分の所属。owner/adminはチーム所属者 | 招待・追加・ロール変更は安全なサーバー処理のみ |
| 指導案 | 同じチームかつ`visibility`/`plan_shares`で許可されたユーザー | 作成者または権限のあるcoach/admin。`created_by = auth.uid()`を強制 |
| 練習スナップショット | 親指導案と同じ閲覧権 | 親指導案の編集権限を持つユーザー |
| コメント・修正提案 | 親指導案を閲覧できるユーザー | 許可されたメンバーが作成。提案の適用・却下は指導案の作成者または権限者 |
| バージョン履歴 | 親指導案を閲覧できるユーザー | クライアントから直接更新・削除させず、トリガー/RPCで追加のみ |
| 添付ファイル | 親指導案へのアクセス権を持つユーザー | 同じ権限を持つユーザー。非公開バケットと短時間の署名付きURLを使用 |

RLSのチーム権限判定関数が必要な場合は、再帰的なRLS参照を避ける目的を明確にし、`SECURITY DEFINER`、固定`search_path`、完全修飾名、最小限の`EXECUTE`権限を適用する。関数内で任意SQLを実行しない。ユーザーが送る`team_id`、`created_by`、`role`、`status`を信用せず、`auth.uid()`とDB上の所属・役割から決定する。

レビュー提案は任意の列名やSQLを受け取らず、許可フィールドの一覧と型をサーバーで検証する。提案適用時には`content_version`が作成時と一致することを確認し、古い提案で新しい編集を上書きしない。

## 7. Storage・PWA・アプリの安全対策

- Storageはprivate bucketにし、オブジェクトパスにチームUUIDを含め、DBの指導案アクセス権と同等のポリシーを適用する。
- アップロードは許可MIME、最大サイズ、拡張子を検査する。ファイル名をパスとして信用せず、ランダムなオブジェクトIDを使う。
- Service Workerは静的アセットのみをキャッシュする。認証済みAPI応答、署名付きURL、ユーザー固有データを共有キャッシュしない。
- サインアウト時に端末内のユーザー固有キャッシュを消去する。オフライン保存を導入する場合は、端末共有・紛失時のリスク、再同期競合、削除時の挙動を別途設計する。
- XSS対策としてユーザー入力をHTMLとして実行しない。CSP、依存更新、型・スキーマ検証を継続する。
- ログに認証トークン、招待トークン、指導案本文などの機密情報を出さない。

## 8. インデックス・整合性

- `team_members(user_id, status)` と`team_members(team_id, role, status)`。
- `plans(team_id, status, practice_date)`、`plans(team_id, updated_at)`。
- `plan_drills(plan_id, position)`、`plan_participant_counts(plan_id, category_label)`。
- `plan_shares(user_id, plan_id)`、`plan_comments(plan_id, created_at)`、`plan_suggestions(plan_id, status)`。
- `plan_versions(plan_id, version_number)`は一意制約。
- `print_templates(team_id)`の既定テンプレートは部分一意インデックスでチーム当たり1件に制限。
- `updated_at`自動更新、`content_version`増分、`participant_count >= 0`、有効なロール/状態、同一チーム内の複合FKをDB制約またはトリガーで保証する。

## 9. 本番公開までの段階

1. **要件確定**：ホスティング先、Supabaseプロジェクト、ログイン方式、招待制か公開登録か、チームロール、退会・削除・保持期間を決める。
2. **ステージング構築**：本番とは別のSupabase環境を作り、シークレットと環境変数を分離する。
3. **マイグレーション作成**：テーブル、FK、インデックス、トリガー、RLS、Storageポリシーを小さな変更単位で管理する。
4. **権限テスト**：別チーム間、未ログイン、viewer、reviewer、coach、admin、owner、招待未受諾、アーカイブ状態のアクセスを自動テストする。
5. **認証と画面接続**：プロフィール作成、招待受諾、権限に応じたUIを追加する。UI非表示だけに頼らず、DB側で拒否されることを確認する。
6. **データ移行**：localStorageからの移行は本人の明示操作とし、事前エクスポート、件数・内容確認、重複処理、失敗時の再試行を用意する。サーバー保存成功前に端末側の唯一のデータを削除しない。
7. **本番公開**：マイグレーションのバックアップ/復旧手順、監視、ロールバック、個人情報問い合わせ先を確認してから公開する。

### 環境・運用

- 開発・ステージング・本番でSupabaseプロジェクト、認証設定、環境変数、Storageを分ける。
- CIで型チェック、Lint、テスト、ビルド、マイグレーション検証を実行し、ステージングでRLSを含む統合テストを通してから本番へ適用する。
- ホスティング環境のSecret Managerを使い、秘密鍵を開発者端末やCIログへ出力しない。HTTPSを必須にし、ブラウザー側のCSP等のセキュリティヘッダーを設定する。
- Supabaseのバックアップ機能・保持期間をプランと要件に合わせて決め、定期的に別環境への復旧を試す。許容できるデータ損失時間（RPO）と復旧時間（RTO）は公開前に合意する。
- 認証失敗、Edge Function失敗、DB/Storage容量、バックアップ状態を監視する。ログにはトークンや指導案本文を含めない。

## 10. 公開前のセキュリティ確認

- [ ] 各テーブルとStorageでRLSが有効、未認証アクセスが拒否される。
- [ ] AチームのユーザーがBチームのIDを指定しても、読み書き・検索・添付取得ができない。
- [ ] `created_by`偽装、ロール自己昇格、招待再利用、期限切れ招待が拒否される。
- [ ] reviewer/viewerが元指導案を書き換えられず、提案は作成者の確認後にのみ適用できる。
- [ ] 同時更新で古い内容を無条件に上書きしない。
- [ ] Service Role Key、JWT、招待トークン、個人データがクライアント配布物・ログ・Gitに含まれない。
- [ ] バックアップからの復旧をステージングで実施できる。
- [ ] アカウント退会、チーム脱退、チームアーカイブ、データエクスポート・削除を利用者に説明できる。

## 未決事項

SQLマイグレーション作成前に、Supabaseプロジェクトの有無・既存スキーマ、ホスティング先、認証方法（メール等）、チーム招待ルール、データ保持期間、バックアップの目標復旧時間を確定する。これらが未確定の間は、実DBへの接続・変更や本番公開を行わない。
