-- ============================================
-- Ad Dashboard SaaS - Supabase スキーマ（MVP版）
-- Supabase の SQL Editor にコピペして実行してください
-- ============================================
-- 注意：users テーブルは作りません。
-- Supabase Auth が auth.users にユーザーを自動保存するため、
-- campaigns.user_id を auth.users(id) に直接紐付けます。

-- --------------------------------------------
-- 1. campaigns テーブル
-- --------------------------------------------
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  platform VARCHAR(50) NOT NULL,
  budget NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (budget >= 0),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT end_after_start CHECK (end_date >= start_date)
);

CREATE INDEX idx_campaigns_user_id ON campaigns(user_id);

-- --------------------------------------------
-- 2. ad_results テーブル（日次の成果データ）
-- --------------------------------------------
CREATE TABLE ad_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  impressions INTEGER NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  conversions INTEGER NOT NULL DEFAULT 0 CHECK (conversions >= 0),
  cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (cost >= 0),
  revenue NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (revenue >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, date)
);

CREATE INDEX idx_ad_results_campaign_date ON ad_results(campaign_id, date DESC);

-- --------------------------------------------
-- 3. RLS（行レベルセキュリティ）
-- --------------------------------------------
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_results ENABLE ROW LEVEL SECURITY;

-- 自分のキャンペーンだけ操作できる
CREATE POLICY "own campaigns" ON campaigns
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 自分のキャンペーンに紐づく結果だけ操作できる
CREATE POLICY "own ad_results" ON ad_results
  FOR ALL
  USING (
    campaign_id IN (SELECT id FROM campaigns WHERE user_id = auth.uid())
  )
  WITH CHECK (
    campaign_id IN (SELECT id FROM campaigns WHERE user_id = auth.uid())
  );

-- ============================================
-- ここまで実行したら：
-- 1. Authentication > Providers > Email を有効化
--    （Confirm email は OFF にするとテストが楽）
-- 2. Authentication > Users > Add user でテストユーザー作成
--    例: test@example.com / password123
-- 3. 下のシードデータの 'test@example.com' を
--    実際に作ったユーザーの email に変えて実行
-- ============================================

-- --------------------------------------------
-- 4. シードデータ（テストユーザー作成後に実行）
-- --------------------------------------------
DO $$
DECLARE
  uid UUID;
  c1 UUID;
  c2 UUID;
  c3 UUID;
  d DATE;
BEGIN
  -- テストユーザーの ID を取得（email を自分のものに変更）
  SELECT id INTO uid FROM auth.users WHERE email = 'test@example.com';
  IF uid IS NULL THEN
    RAISE EXCEPTION 'ユーザーが見つかりません。先に Authentication > Users でユーザーを作成してください。';
  END IF;

  -- キャンペーン3件
  INSERT INTO campaigns (user_id, name, platform, budget, start_date, end_date)
  VALUES (uid, '春の新生活キャンペーン', 'Google Ads', 300000, CURRENT_DATE - 30, CURRENT_DATE + 30)
  RETURNING id INTO c1;

  INSERT INTO campaigns (user_id, name, platform, budget, start_date, end_date)
  VALUES (uid, 'Instagram ブランド認知', 'Instagram', 150000, CURRENT_DATE - 30, CURRENT_DATE + 14)
  RETURNING id INTO c2;

  INSERT INTO campaigns (user_id, name, platform, budget, start_date, end_date)
  VALUES (uid, 'LINE 友だち獲得', 'LINE', 100000, CURRENT_DATE - 20, CURRENT_DATE + 40)
  RETURNING id INTO c3;

  -- 過去30日分の日次データ（乱数でそれっぽく生成）
  FOR i IN 0..29 LOOP
    d := CURRENT_DATE - i;

    INSERT INTO ad_results (campaign_id, date, impressions, clicks, conversions, cost, revenue)
    VALUES (
      c1, d,
      4000 + floor(random() * 3000)::int,
      150 + floor(random() * 150)::int,
      8 + floor(random() * 15)::int,
      6000 + floor(random() * 4000),
      30000 + floor(random() * 50000)
    );

    INSERT INTO ad_results (campaign_id, date, impressions, clicks, conversions, cost, revenue)
    VALUES (
      c2, d,
      8000 + floor(random() * 5000)::int,
      200 + floor(random() * 200)::int,
      3 + floor(random() * 8)::int,
      3500 + floor(random() * 2000),
      12000 + floor(random() * 25000)
    );

    IF i < 20 THEN
      INSERT INTO ad_results (campaign_id, date, impressions, clicks, conversions, cost, revenue)
      VALUES (
        c3, d,
        2500 + floor(random() * 2000)::int,
        80 + floor(random() * 100)::int,
        5 + floor(random() * 10)::int,
        2500 + floor(random() * 1500),
        15000 + floor(random() * 20000)
      );
    END IF;
  END LOOP;
END $$;
