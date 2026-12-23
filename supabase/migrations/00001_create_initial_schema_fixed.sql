/*
# 智绘西夏 - 初始数据库架构 (修复版)

## 1. 新建表

### profiles (用户档案表)
- `id` (uuid, primary key, references auth.users)
- `phone` (text, unique) - 手机号
- `email` (text, unique) - 邮箱
- `openid` (text) - 微信openid (不唯一,同一微信用户可能有多个账号)
- `nickname` (text) - 昵称
- `avatar_url` (text) - 头像URL
- `role` (user_role) - 角色 (user/admin)
- `xixia_coins` (int) - 西夏币积分
- `membership_level` (text) - 会员等级
- `dao_camp` (text) - DAO阵营
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### artifacts (文物表)
- `id` (uuid, primary key)
- `name` (text) - 文物名称
- `model_url` (text) - 3D模型文件链接 (.glb/.gltf)
- `texture_url` (text) - 高清纹理图
- `audio_url` (text) - 语音解说音频
- `description` (text) - 历史背景描述
- `dynasty` (text) - 所属朝代
- `location` (text) - 所属地点
- `hotspots` (jsonb) - 热点交互数据
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### creations (AI作品表)
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles)
- `image_url` (text) - 生成的图片URL
- `prompt` (text) - 使用的Prompt
- `style` (text) - 风格类型 (text2img/img2img)
- `reference_images` (jsonb) - 参考图片数组
- `likes_count` (int) - 点赞数
- `is_public` (boolean) - 是否公开
- `is_minted` (boolean) - 是否铸造为数字藏品
- `nft_hash` (text) - 数字藏品Hash值
- `created_at` (timestamptz)

### products (商品表)
- `id` (uuid, primary key)
- `name` (text) - 商品名称
- `type` (text) - 商品类型 (phone_case/tote_bag/scarf)
- `preview_url` (text) - 预览图URL
- `model_url` (text) - 3D模型URL
- `price` (numeric) - 价格
- `material` (text) - 材质参数
- `customization_area` (jsonb) - 定制区域坐标
- `stock_available` (int) - 可用库存
- `stock_reserved` (int) - 预留库存
- `stock_sold` (int) - 已售库存
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### orders (订单表)
- `id` (uuid, primary key)
- `order_no` (text, unique) - 订单号
- `user_id` (uuid, references profiles)
- `openid` (text) - 微信openid
- `status` (order_status) - 订单状态
- `items` (jsonb) - 订单项数组
- `total_amount` (numeric) - 总金额
- `refunded_amount` (numeric) - 已退款金额
- `wechat_transaction_id` (text) - 微信交易ID
- `shipping_info` (jsonb) - 物流信息
- `version` (int) - 乐观锁版本号
- `paid_at` (timestamptz)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### refunds (退款表)
- `id` (uuid, primary key)
- `refund_no` (text, unique) - 退款单号
- `order_no` (text, references orders)
- `item_index` (int) - 订单项索引
- `user_id` (uuid, references profiles)
- `initiated_by` (text) - 发起方 (user/admin)
- `status` (refund_status) - 退款状态
- `refund_quantity` (int) - 退款数量
- `refund_amount` (numeric) - 退款金额
- `reason` (text) - 退款原因
- `wechat_refund_id` (text) - 微信退款ID
- `version` (int) - 乐观锁版本号
- `completed_at` (timestamptz)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### creation_likes (作品点赞表)
- `user_id` (uuid, references profiles)
- `creation_id` (uuid, references creations)
- `created_at` (timestamptz)
- PRIMARY KEY (user_id, creation_id)

## 2. 安全策略

所有表均为公开表,不启用RLS,以最大化数据可见性和访问便利性。

## 3. 触发器

### handle_new_user
- 当用户确认邮箱后,自动同步到profiles表
- 第一个用户自动设为admin

### update_creation_likes_count
- 当点赞/取消点赞时,自动更新作品的点赞数

### update_updated_at
- 自动更新updated_at字段
*/

-- 创建枚举类型
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'shipped', 'completed', 'cancelled', 'refunded');
CREATE TYPE refund_status AS ENUM ('pending_review', 'processing', 'completed', 'closed', 'abnormal');

-- 创建profiles表
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone text UNIQUE,
  email text UNIQUE,
  openid text,
  nickname text,
  avatar_url text,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  xixia_coins int DEFAULT 0,
  membership_level text DEFAULT 'bronze',
  dao_camp text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建artifacts表
CREATE TABLE IF NOT EXISTS artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  model_url text,
  texture_url text,
  audio_url text,
  description text,
  dynasty text,
  location text,
  hotspots jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建creations表
CREATE TABLE IF NOT EXISTS creations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  prompt text NOT NULL,
  style text DEFAULT 'text2img',
  reference_images jsonb DEFAULT '[]'::jsonb,
  likes_count int DEFAULT 0,
  is_public boolean DEFAULT true,
  is_minted boolean DEFAULT false,
  nft_hash text,
  created_at timestamptz DEFAULT now()
);

-- 创建products表
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  preview_url text NOT NULL,
  model_url text,
  price numeric(10, 2) NOT NULL,
  material text,
  customization_area jsonb DEFAULT '{}'::jsonb,
  stock_available int DEFAULT 0,
  stock_reserved int DEFAULT 0,
  stock_sold int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT stock_nonneg CHECK (stock_available >= 0 AND stock_reserved >= 0 AND stock_sold >= 0)
);

-- 创建orders表
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no text UNIQUE NOT NULL,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  openid text NOT NULL,
  status order_status DEFAULT 'pending'::order_status,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_amount numeric(12, 2) NOT NULL,
  refunded_amount numeric(12, 2) DEFAULT 0,
  wechat_transaction_id text,
  shipping_info jsonb DEFAULT '{}'::jsonb,
  version int DEFAULT 0,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建refunds表
CREATE TABLE IF NOT EXISTS refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_no text UNIQUE,
  order_no text NOT NULL,
  item_index int NOT NULL,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  initiated_by text NOT NULL DEFAULT 'user',
  status refund_status DEFAULT 'pending_review'::refund_status,
  refund_quantity int NOT NULL DEFAULT 1,
  refund_amount numeric(12, 2) NOT NULL,
  reason text,
  wechat_refund_id text,
  version int DEFAULT 0,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建creation_likes表
CREATE TABLE IF NOT EXISTS creation_likes (
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  creation_id uuid NOT NULL REFERENCES creations(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, creation_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_creations_user_id ON creations(user_id);
CREATE INDEX IF NOT EXISTS idx_creations_is_public ON creations(is_public);
CREATE INDEX IF NOT EXISTS idx_creations_created_at ON creations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_refunds_order_no ON refunds(order_no);
CREATE INDEX IF NOT EXISTS idx_refunds_status ON refunds(status);

-- 创建辅助函数
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- 创建触发器函数: 新用户自动同步到profiles
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  
  INSERT INTO public.profiles (id, email, phone, role, openid)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'user'::public.user_role END,
    COALESCE((NEW.raw_user_meta_data->>'openid')::text, NULL)
  );
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- 创建触发器函数: 更新作品点赞数
CREATE OR REPLACE FUNCTION update_creation_likes_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE creations SET likes_count = likes_count + 1 WHERE id = NEW.creation_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE creations SET likes_count = likes_count - 1 WHERE id = OLD.creation_id;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS on_creation_like_change ON creation_likes;
CREATE TRIGGER on_creation_like_change
  AFTER INSERT OR DELETE ON creation_likes
  FOR EACH ROW
  EXECUTE FUNCTION update_creation_likes_count();

-- 创建触发器函数: 自动更新updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_artifacts_updated_at ON artifacts;
CREATE TRIGGER update_artifacts_updated_at
  BEFORE UPDATE ON artifacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_refunds_updated_at ON refunds;
CREATE TRIGGER update_refunds_updated_at
  BEFORE UPDATE ON refunds
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- 创建RPC函数: 获取可退款金额
CREATE OR REPLACE FUNCTION get_refundable_amount(
  p_order_no text,
  p_item_index int
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_item jsonb;
  v_subtotal numeric;
  v_refunded_amount numeric;
BEGIN
  SELECT items->p_item_index INTO v_item
  FROM orders
  WHERE order_no = p_order_no;
  
  IF v_item IS NULL THEN
    RETURN 0;
  END IF;
  
  v_subtotal := (v_item->>'subtotal')::numeric;
  v_refunded_amount := COALESCE((v_item->>'refunded_amount')::numeric, 0);
  
  RETURN v_subtotal - v_refunded_amount;
END;
$$;

-- 创建RPC函数: 更新订单项退款金额
CREATE OR REPLACE FUNCTION update_item_refund_amount(
  p_order_no text,
  p_item_index int,
  p_refund_quantity int,
  p_refund_amount numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_item jsonb;
  v_refunded_quantity int;
  v_refunded_amount numeric;
BEGIN
  SELECT items->p_item_index INTO v_item
  FROM orders
  WHERE order_no = p_order_no;
  
  v_refunded_quantity := COALESCE((v_item->>'refunded_quantity')::int, 0) + p_refund_quantity;
  v_refunded_amount := COALESCE((v_item->>'refunded_amount')::numeric, 0) + p_refund_amount;
  
  UPDATE orders
  SET items = jsonb_set(
    jsonb_set(
      items,
      ARRAY[p_item_index::text, 'refunded_quantity'],
      to_jsonb(v_refunded_quantity)
    ),
    ARRAY[p_item_index::text, 'refunded_amount'],
    to_jsonb(v_refunded_amount)
  ),
  refunded_amount = refunded_amount + p_refund_amount
  WHERE order_no = p_order_no;
END;
$$;

-- 插入初始数据: 示例文物
INSERT INTO artifacts (name, description, dynasty, location) VALUES
('西夏文佛经', '西夏文字书写的佛教经典,展现了西夏独特的文字系统和佛教文化', '西夏', '宁夏博物馆'),
('鎏金铜牛', '西夏时期的青铜器,造型精美,工艺精湛', '西夏', '西夏陵'),
('妙音鸟石雕', '西夏陵出土的石雕,形象生动,寓意吉祥', '西夏', '西夏陵');

-- 插入初始数据: 示例商品 (使用真实图片URL)
INSERT INTO products (name, type, preview_url, price, stock_available) VALUES
('西夏文创手机壳', 'phone_case', 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_f63c07ce-2d68-4fc3-a393-03e44e88aa5a.jpg', 49.90, 100),
('西夏帆布袋', 'tote_bag', 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_6d7d90e1-c89f-49ca-8b4c-e262e7634822.jpg', 39.90, 100),
('西夏丝巾', 'scarf', 'https://miaoda-site-img.cdn.bcebos.com/images/baidu_image_search_8bdff886-8f98-44e2-8f31-7177008ff548.jpg', 89.90, 50);