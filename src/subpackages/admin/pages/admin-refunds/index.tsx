import {Text, View} from '@tarojs/components'
import './index.scss'

export default function AdminRefunds() {
  return (
    <View className="min-h-screen bg-background texture-paper p-4">
      <Text className="text-2xl font-bold text-foreground">退款管理</Text>
      <Text className="text-sm text-muted-foreground mt-2">管理员退款审核</Text>
    </View>
  )
}
