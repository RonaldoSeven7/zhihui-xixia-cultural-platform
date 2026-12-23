import {Text, View} from '@tarojs/components'
import './index.scss'

export default function OrderDetail() {
  return (
    <View className="min-h-screen bg-background texture-paper p-4">
      <Text className="text-2xl font-bold text-foreground">订单详情</Text>
      <Text className="text-sm text-muted-foreground mt-2">订单详细信息</Text>
    </View>
  )
}
