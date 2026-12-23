-- ============================================================================
-- 智绘西夏文化遗产数字化平台 - 数据库初始化脚本
-- ============================================================================
-- 使用方法：
-- 1. 打开 Supabase Dashboard → SQL Editor
-- 2. 复制粘贴此脚本
-- 3. 点击 Run 执行
-- ============================================================================

-- 1. 用户资料表 (profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone VARCHAR(20),
  email VARCHAR(255),
  openid VARCHAR(255),
  nickname VARCHAR(100),
  avatar_url TEXT,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  xixia_coins INTEGER DEFAULT 0,
  membership_level VARCHAR(50),
  dao_camp VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 文物表 (artifacts)
CREATE TABLE IF NOT EXISTS public.artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  model_url TEXT,
  texture_url TEXT,
  audio_url TEXT,
  description TEXT,
  dynasty VARCHAR(100),
  location VARCHAR(255),
  hotspots JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. AI创作作品表 (creations)
CREATE TABLE IF NOT EXISTS public.creations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  prompt TEXT,
  style VARCHAR(100),
  reference_images JSONB DEFAULT '[]'::jsonb,
  likes_count INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT false,
  is_minted BOOLEAN DEFAULT false,
  nft_hash VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 点赞关系表 (creation_likes)
CREATE TABLE IF NOT EXISTS public.creation_likes (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  creation_id UUID REFERENCES public.creations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, creation_id)
);

-- 5. 商品表 (products)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('phone_case', 'tote_bag', 'scarf', 'other')),
  preview_url TEXT,
  model_url TEXT,
  price NUMERIC(10, 2) NOT NULL,
  material VARCHAR(255),
  customization_area JSONB,
  stock_available INTEGER DEFAULT 0,
  stock_reserved INTEGER DEFAULT 0,
  stock_sold INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. 订单表 (orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no VARCHAR(50) UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  openid VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'completed', 'cancelled', 'refunded')),
  items JSONB NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  refunded_amount NUMERIC(10, 2) DEFAULT 0,
  wechat_transaction_id VARCHAR(255),
  shipping_info JSONB,
  version INTEGER DEFAULT 1,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 退款表 (refunds)
CREATE TABLE IF NOT EXISTS public.refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_no VARCHAR(50) UNIQUE NOT NULL,
  order_no VARCHAR(50) REFERENCES public.orders(order_no),
  item_index INTEGER,
  user_id UUID REFERENCES public.profiles(id),
  initiated_by VARCHAR(20) CHECK (initiated_by IN ('user', 'admin')),
  status VARCHAR(50) DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'processing', 'completed', 'closed', 'abnormal')),
  refund_quantity INTEGER NOT NULL,
  refund_amount NUMERIC(10, 2) NOT NULL,
  reason TEXT,
  wechat_refund_id VARCHAR(255),
  version INTEGER DEFAULT 1,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 索引优化
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_creations_user_id ON public.creations(user_id);
CREATE INDEX IF NOT EXISTS idx_creations_is_public ON public.creations(is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_creation_likes_creation_id ON public.creation_likes(creation_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_refunds_order_no ON public.refunds(order_no);

-- ============================================================================
-- Row Level Security (RLS) 策略
-- ============================================================================

-- 启用RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creation_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;

-- profiles: 用户只能查看和更新自己的资料
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- artifacts: 所有人可查看，仅管理员可编辑
CREATE POLICY "Everyone can view artifacts" ON public.artifacts FOR SELECT USING (true);
CREATE POLICY "Only admins can manage artifacts" ON public.artifacts FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- creations: 用户可管理自己的作品，公开作品所有人可查看
CREATE POLICY "Users can view public creations" ON public.creations FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can insert own creations" ON public.creations FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own creations" ON public.creations FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own creations" ON public.creations FOR DELETE USING (user_id = auth.uid());

-- creation_likes: 用户可管理自己的点赞
CREATE POLICY "Users can view all likes" ON public.creation_likes FOR SELECT USING (true);
CREATE POLICY "Users can manage own likes" ON public.creation_likes FOR ALL USING (user_id = auth.uid());

-- products: 所有人可查看，仅管理员可编辑
CREATE POLICY "Everyone can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Only admins can manage products" ON public.products FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- orders: 用户只能查看自己的订单
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own orders" ON public.orders FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins can view all orders" ON public.orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- refunds: 用户可查看自己的退款，管理员可查看所有
CREATE POLICY "Users can view own refunds" ON public.refunds FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create refunds" ON public.refunds FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins can manage all refunds" ON public.refunds FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================================
-- 触发器：自动更新 updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_artifacts_updated_at BEFORE UPDATE ON public.artifacts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_refunds_updated_at BEFORE UPDATE ON public.refunds FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- Storage Buckets（需要在 Supabase Dashboard → Storage 中手动创建）
-- ============================================================================

-- Bucket 1: user-uploads（用户上传的参考图）
-- 配置：Public, Max file size: 10MB

-- Bucket 2: creations（AI生成的作品）
-- 配置：Public, Max file size: 10MB

-- ============================================================================
-- 初始化示例数据（可选）
-- ============================================================================

-- 插入示例文物数据
INSERT INTO public.artifacts (name, texture_url, description, dynasty, location) VALUES
('西夏文佛经残页', 'https://picsum.photos/400/300?random=1', '西夏文佛经残页，出土于黑水城遗址，是研究西夏文字和佛教文化的重要实物资料。', '西夏', '宁夏银川'),
('西夏鎏金铜佛', 'https://picsum.photos/400/300?random=2', '西夏时期的鎏金铜佛造像，工艺精湛，体现了西夏佛教艺术的高超水平。', '西夏', '宁夏贺兰山'),
('西夏剔刻花瓷瓶', 'https://picsum.photos/400/300?random=3', '西夏剔刻花装饰技法的代表作品，釉色青翠，纹饰精美。', '西夏', '宁夏灵武')
ON CONFLICT DO NOTHING;

-- 插入示例商品数据
INSERT INTO public.products (name, type, preview_url, price, stock_available) VALUES
('西夏纹样手机壳', 'phone_case', 'https://picsum.photos/300/300?random=101', 49.90, 100),
('敦煌配色帆布袋', 'tote_bag', 'https://picsum.photos/300/300?random=102', 79.90, 50),
('党项图腾丝巾', 'scarf', 'https://picsum.photos/300/300?random=103', 129.90, 30)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 完成！
-- ============================================================================

-- 检查表创建情况
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
