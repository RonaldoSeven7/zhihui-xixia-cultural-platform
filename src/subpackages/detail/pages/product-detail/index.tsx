import {Text, View} from '@tarojs/components'
import './index.scss'

export default function ProductDetail() {
  return (
    <View className="min-h-screen bg-background texture-paper p-4">
      <Text className="text-2xl font-bold text-foreground">商品详情</Text>
      <Text className="text-sm text-muted-foreground mt-2">商品详细信息</Text>
    </View>
  )
}
