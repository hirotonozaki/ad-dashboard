# Ad Dashboard — 広告管理ダッシュボード SaaS（MVP）

広告運用の現場では、Google Ads・Instagram・LINE など媒体ごとに管理画面が分かれており、横断的な成果把握に手間がかかります。本アプリは、複数媒体のキャンペーンと成果データを 1 つのダッシュボードに集約し、**広告費・CTR・CVR・ROAS などの主要指標を一元管理する SaaS** を想定して設計・実装したプロトタイプです。

**認証 / CRUD / リレーショナル DB 設計 / KPI 集計 / データ可視化** を一貫して実装しています。

## デモ

- URL: https://your-app.vercel.app （Vercel デプロイ後に差し替え）
- テストアカウント: `test@example.com` / `password123`

## スクリーンショット

### ダッシュボード（KPI + グラフ）
![ダッシュボード](docs/screenshots/dashboard.png)

### キャンペーン管理（一覧・作成・編集・削除）
![キャンペーン一覧](docs/screenshots/campaigns.png)

### ログイン
![ログイン](docs/screenshots/login.png)

## 主な機能

- **認証**: Email / Password ログイン・ログアウト（Supabase Auth）
- **キャンペーン管理**: 作成・一覧・編集・削除（CRUD）。一覧ではキャンペーン別に消化金額・クリック数・CV数・ROASを集計表示し、配信期間からステータス（配信前 / 配信中 / 終了）を自動判定
- **KPI 自動計算**: 広告費・表示回数・クリック数・CV数・CTR・CVR・CPA・ROAS
- **グラフ表示**: 日別広告費・クリック数・CV数の推移（エリアチャート）、媒体別成果（棒グラフ）
- **マルチユーザー対応**: Row Level Security（RLS）により、自分のデータのみ閲覧・操作可能

## 技術スタック

| カテゴリ | 技術 |
|---|---|
| フロントエンド | React 18 / TypeScript / Vite |
| ルーティング | React Router v6 |
| バックエンド / DB | Supabase（PostgreSQL + Auth + RLS） |
| グラフ | Recharts |
| スタイリング | SCSS Modules |
| デプロイ | Vercel |

## ER 図

```mermaid
erDiagram
    AUTH_USERS ||--o{ CAMPAIGNS : "1ユーザーが複数所有"
    CAMPAIGNS ||--o{ AD_RESULTS : "1キャンペーンに日次データ"

    AUTH_USERS {
        uuid id PK
        text email
    }

    CAMPAIGNS {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar platform
        numeric budget
        date start_date
        date end_date
        varchar status
    }

    AD_RESULTS {
        uuid id PK
        uuid campaign_id FK
        date date
        int impressions
        int clicks
        int conversions
        numeric cost
        numeric revenue
    }
```

※ `AUTH_USERS` は Supabase Auth が自動管理する `auth.users` テーブルです。認証情報の二重管理を避けるため、自前の users テーブルは作成せず、`campaigns.user_id` から直接外部キーで参照しています。

### DB 設計のポイント

- `ad_results` は「1キャンペーン × 1日 = 1レコード」の日次粒度。`UNIQUE(campaign_id, date)` で重複を防止
- KPI（CTR / CVR / CPA / ROAS）は DB に保存せず、生データからフロントで計算（導出値を保存しない設計）
- 外部キーに `ON DELETE CASCADE` を設定し、キャンペーン削除時に成果データも自動削除
- RLS ポリシーで `auth.uid()` と `user_id` を照合し、**DB レベルで**他ユーザーのデータへのアクセスを遮断

## KPI の計算式

| KPI | 計算式 | 意味 |
|---|---|---|
| CTR（クリック率） | クリック数 ÷ 表示回数 × 100 | 表示された広告がクリックされた割合 |
| CVR（コンバージョン率） | CV数 ÷ クリック数 × 100 | クリックから成果（購入・申込など）に至った割合 |
| CPA（顧客獲得単価） | 広告費 ÷ CV数 | 成果 1 件の獲得にかかった費用 |
| ROAS（広告費用対効果） | 売上 ÷ 広告費 × 100 | 広告費 1 円あたりの売上回収率 |

実装は [`src/utils/calculateKpi.ts`](src/utils/calculateKpi.ts)。分母が 0 になるケース（クリック 0 件など）では 0 を返し、0 除算を防いでいます。

キャンペーンのステータス（配信前 / 配信中 / 終了）も DB に保存せず、配信期間と今日の日付から導出しています（[`src/utils/campaignStatus.ts`](src/utils/campaignStatus.ts)）。導出可能な値を保存しないことで、データの不整合を防ぐ設計です。

## セットアップ

### 1. リポジトリを取得

```bash
git clone https://github.com/hirotonozaki/ad-dashboard-saas.git
cd ad-dashboard-saas
npm install
```

### 2. Supabase を準備

1. [supabase.com](https://supabase.com) でプロジェクトを作成
2. SQL Editor で `supabase/schema.sql` の **テーブル作成〜RLS の部分** を実行
3. Authentication → Providers → Email を有効化（Confirm email は OFF 推奨）
4. Authentication → Users → Add user で `test@example.com` / `password123` を作成
5. SQL Editor で `schema.sql` の **シードデータ部分**（`DO $$ ... $$`）を実行

### 3. 環境変数を設定

```bash
cp .env.example .env.local
```

`.env.local` に Supabase ダッシュボードの値を設定:

- `VITE_SUPABASE_URL`: Settings → API の Project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Settings → API Keys の Publishable key（`sb_publishable_...`）

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
```

> 旧 `anon` キー（JWT形式）は2026年末に廃止予定のため、新しい Publishable Key を使用しています。

### 4. 起動

```bash
npm run dev
```

http://localhost:5173 でログイン画面が表示されます。

## デプロイ（Vercel）

React Router を使った SPA のため、直接 URL アクセス時に `index.html` へフォールバックする設定（`vercel.json`）を同梱しています。

1. GitHub にリポジトリを push
2. Vercel の「Add New → Project」からリポジトリをインポート（Framework は Vite が自動検出）
3. **Environment Variables** に以下を設定
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy

## ディレクトリ構成

```
src/
├── app/                  # ルーター・App ルート
├── components/
│   ├── common/           # レイアウト（Sidebar + Header）
│   └── dashboard/        # KPIカード・グラフ
├── features/             # 機能単位でページとロジックを集約
│   ├── auth/             # ログイン・認証フック・ルート保護
│   ├── campaigns/        # CRUD ページ・サービス・型
│   └── dashboard/        # ダッシュボードページ
├── lib/                  # Supabase クライアント
├── utils/                # KPI 計算・数値フォーマット
└── styles/               # グローバル SCSS
```

設計方針:

- **features ベースの構成**: 機能ごとにページ・サービス・型をまとめ、機能追加時の影響範囲を限定
- **Service 層の分離**: Supabase へのアクセスは `*Service.ts` に集約し、コンポーネントは API の実装詳細を知らない
- **型安全**: DB の行型（`Campaign`, `AdResult`）とフォーム型（`CampaignForm`）を分離

## 今後の拡張予定

- [ ] 日付範囲フィルター
- [ ] 前期間との比較表示（KPI の増減率）
- [ ] 成果データの手動入力・CSV インポート
- [ ] キャンペーン詳細ページ（キャンペーン単位の KPI）
- [ ] Supabase Realtime によるリアルタイム更新

## ライセンス

MIT
