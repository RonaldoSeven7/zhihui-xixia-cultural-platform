import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useEffect, useRef, useState} from 'react'
import {useUser, useToast} from '@/store'
import {getUserOrders} from '@/db/api'
import type {Order} from '@/types/database'
import './index.scss'

export default function Orders() {
  // ========== P9级Store使用 ==========
  const {user} = useUser()
  const {showToast} = useToast()

  // ✅ 本地状态：订单列表（暂时不放Store，因为使用频率低）
  const [orders, setOrders] = useState<Order[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [selectedTab, setSelectedTab] = useState('all')

  // ✅ 防止内存泄漏
  const isActive = useRef(true)

  useEffect(() => {
    return () => {
      isActive.current = false
    }
  }, [])

  // 加载订单列表
  const loadOrders = async () => {
    if (!user) {
      showToast('请先登录', 'error')
      setTimeout(() => {
        Taro.reLaunch({url: '/subpackages/user/pages/login/index'})
      }, 1500)
      return
    }

    setStatus('loading')

    try {
      const data = await getUserOrders(user.id)
      if (isActive.current) {
        setOrders(data)
        setStatus('success')
      }
    } catch (error) {
      console.error('加载订单失败:', error)
      if (isActive.current) {
        setStatus('error')
        showToast('加载订单失败', 'error')
      }
    }
  }

  // ✅ 页面显示时加载
  useDidShow(() => {
    if (user) {
      loadOrders()
    }
  })

  // 订单状态标签
  const statusTabs = [
    {id: 'all', name: '全部'},
    {id: 'pending', name: '待支付'},
    {id: 'paid', name: '待发货'},
    {id: 'shipped', name: '已发货'},
    {id: 'completed', name: '已完成'}
  ]

  // 过滤订单
  const filteredOrders = selectedTab === 'all' ? orders : orders.filter((o) => o.status === selectedTab)

  // 获取状态文本
  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      pending: '待支付',
      paid: '待发货',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消',
      refunded: '已退款'
    }
    return map[status] || status
  }

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'text-accent',
      paid: 'text-primary',
      shipped: 'text-secondary',
      completed: 'text-success',
      cancelled: 'text-muted-foreground',
      refunded: 'text-destructive'
    }
    return map[status] || 'text-muted-foreground'
  }

  // 查看订单详情
  const viewOrder = (orderNo: string) => {
    Taro.navigateTo({url: `/subpackages/detail/pages/order-detail/index?orderNo=${orderNo}`})
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">我的订单</Text>
          <Text className="text-sm text-white/80 block">{orders.length} 个订单</Text>
        </View>

        {/* 状态标签 */}
        <View className="px-4 -mt-4 mb-4">
          <View className="bg-card rounded-2xl p-3 shadow-elegant">
            <ScrollView scrollX className="whitespace-nowrap">
              <View className="flex flex-row gap-2">
                {statusTabs.map((tab) => (
                  <View
                    key={tab.id}
                    className={`rounded-xl px-4 py-2 ${
                      selectedTab === tab.id ? 'bg-gradient-primary' : 'bg-muted'
                    }`}
                    onClick={() => setSelectedTab(tab.id)}>
                    <Text
                      className={`text-sm font-bold ${
                        selectedTab === tab.id ? 'text-white' : 'text-muted-foreground'
                      }`}>
                      {tab.name}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* 订单列表 */}
        <View className="px-4 pb-6">
          {/* Loading状态 */}
          {status === 'loading' && (
            <View className="flex flex-col items-center justify-center py-12">
              <View className="i-mdi-loading animate-spin text-3xl text-primary mb-2" />
              <Text className="text-muted-foreground">加载中...</Text>
            </View>
          )}

          {/* 错误状态 */}
          {status === 'error' && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-alert-circle text-5xl text-destructive mb-3" />
              <Text className="text-foreground font-bold mb-2">加载失败</Text>
              <Text className="text-muted-foreground text-sm mb-4">请检查网络连接</Text>
              <View className="bg-primary rounded-lg px-4 py-2" onClick={loadOrders}>
                <Text className="text-white text-sm">重试</Text>
              </View>
            </View>
          )}

          {/* 订单卡片 */}
          {filteredOrders.length > 0 && (
            <View className="space-y-4">
              {filteredOrders.map((order) => (
                <View
                  key={order.order_no}
                  className="bg-card rounded-2xl overflow-hidden shadow-elegant"
                  onClick={() => viewOrder(order.order_no)}>
                  {/* 订单头部 */}
                  <View className="bg-muted/50 px-4 py-3 flex flex-row items-center justify-between">
                    <Text className="text-sm text-foreground font-bold">订单号: {order.order_no}</Text>
                    <Text className={`text-sm font-bold ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </Text>
                  </View>

                  {/* 商品信息 */}
                  <View className="p-4">
                    <View className="flex flex-row items-center mb-3">
                      {order.product_name && (
                        <>
                          {order.custom_image_url && (
                            <Image src={order.custom_image_url} mode="aspectFill" className="w-16 h-16 rounded-lg mr-3" />
                          )}
                          <View className="flex-1">
                            <Text className="text-base text-foreground font-bold block mb-1">{order.product_name}</Text>
                            <Text className="text-sm text-muted-foreground block">数量: {order.quantity}</Text>
                          </View>
                        </>
                      )}
                    </View>

                    {/* 订单金额 */}
                    <View className="flex flex-row items-center justify-between pt-3 border-t border-border">
                      <Text className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleString()}
                      </Text>
                      <Text className="text-lg font-bold text-primary">¥{order.total_amount}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 空状态 */}
          {filteredOrders.length === 0 && status === 'success' && (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-receipt text-5xl text-muted-foreground mb-3" />
              <Text className="text-muted-foreground">
                {selectedTab === 'all' ? '还没有订单' : `没有${statusTabs.find((t) => t.id === selectedTab)?.name}订单`}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}
