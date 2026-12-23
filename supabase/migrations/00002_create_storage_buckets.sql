/*
# 创建存储桶

## 1. 创建桶
- app-95d0cp3vk7wh_creations_images - 用户AI作品图片
- app-95d0cp3vk7wh_uploads_images - 用户上传的参考图片

## 2. 存储策略
- 所有用户可以上传图片
- 所有图片公开可访问
- 文件大小限制: 10MB
*/

-- 创建AI作品图片存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-95d0cp3vk7wh_creations_images',
  'app-95d0cp3vk7wh_creations_images',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- 创建用户上传图片存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-95d0cp3vk7wh_uploads_images',
  'app-95d0cp3vk7wh_uploads_images',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp']
)
ON CONFLICT (id) DO NOTHING;

-- 设置存储策略: 所有用户可以上传
CREATE POLICY "Allow all uploads to creations bucket"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'app-95d0cp3vk7wh_creations_images');

CREATE POLICY "Allow all uploads to uploads bucket"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'app-95d0cp3vk7wh_uploads_images');

-- 设置存储策略: 所有图片公开可访问
CREATE POLICY "Allow public access to creations"
ON storage.objects FOR SELECT
USING (bucket_id = 'app-95d0cp3vk7wh_creations_images');

CREATE POLICY "Allow public access to uploads"
ON storage.objects FOR SELECT
USING (bucket_id = 'app-95d0cp3vk7wh_uploads_images');