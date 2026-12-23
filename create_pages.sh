#!/bin/bash

# 创建页面目录和基础文件的脚本

PAGES=(
  "aigc-studio:灵境·智绘:AIGC创作工作室"
  "museum:全息·博览:3D文物博物馆"
  "diy-shop:文创·工坊:文创商品定制"
  "community:共识·社区:社区作品流"
  "profile:我的:个人中心"
  "my-creations:我的作品:我的AI作品列表"
  "creation-detail:作品详情:作品详细信息"
  "orders:我的订单:订单列表"
  "order-detail:订单详情:订单详细信息"
  "admin-refunds:退款管理:管理员退款审核"
  "artifact-detail:文物详情:文物详细信息"
  "product-detail:商品详情:商品详细信息"
)

for page_info in "${PAGES[@]}"; do
  IFS=':' read -r page_name nav_title desc <<< "$page_info"
  page_dir="src/pages/$page_name"
  
  mkdir -p "$page_dir"
  
  # 创建 index.tsx
  cat > "$page_dir/index.tsx" << ENDTSX
import { View, Text } from '@tarojs/components'
import './index.scss'

export default function ${page_name^}() {
  return (
    <View className="min-h-screen bg-background texture-paper p-4">
      <Text className="text-2xl font-bold text-foreground">$nav_title</Text>
      <Text className="text-sm text-muted-foreground mt-2">$desc</Text>
    </View>
  )
}
ENDTSX

  # 创建 index.config.ts
  cat > "$page_dir/index.config.ts" << ENDCONFIG
export default definePageConfig({
  navigationBarTitleText: '$nav_title'
})
ENDCONFIG

  # 创建 index.scss
  cat > "$page_dir/index.scss" << ENDSCSS
// $nav_title 样式
ENDSCSS

  echo "Created $page_name"
done

echo "All pages created successfully!"
