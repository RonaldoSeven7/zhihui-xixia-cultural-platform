import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useEffect, useState, useRef} from 'react'
import {useProducts, useCart, useToast} from '@/store'
import './index.scss'

export default function DiyShop() {
  // ========== P9级Store使用 ==========
  // ✅ 商品列表：使用Store缓存，不会重复请求
  const {products, status, error, loadProducts} = useProducts(true)
  const {cart, itemCount, addToCart} = useCart()
  const {showToast} = useToast()

  // ✅ 本地UI状态：分类选择（不需要全局管理）
  const [selectedCategory, setSelectedCategory] = useState('all')

  // ✅ 防止内存泄漏
  const isActive = useRef(true)

  useEffect(() => {
    return () => {
      isActive.current = false
    }
  }, [])

  // ✅ 错误处理
  useEffect(() => {
    if (error && isActive.current) {
      showToast('加载商品失败，请稍后重试', 'error')
    }
  }, [error])

  const categories = [
    {id: 'all', name: '全部', icon: 'i-mdi-view-grid'},
    {id: 'phone_case', name: '手机壳', icon: 'i-mdi-cellphone'},
    {id: 'tote_bag', name: '帆布袋', icon: 'i-mdi-bag-personal'},
    {id: 'scarf', name: '丝巾', icon: 'i-mdi-scarf'}
  ]

  // ✅ 过滤商品（使用Store数据）
  const filteredProducts =
    selectedCategory === 'all' ? products : products.filter((p) => p.type === selectedCategory)

  const viewProduct = (id: string) => {
    Taro.navigateTo({url: `/subpackages/detail/pages/product-detail/index?id=${id}`})
  }

  return (
    <View className="min-h-screen bg-gradient-dark">
      <ScrollView scrollY className="h-screen" style={{background: 'transparent'}}>
        {/* 顶部标题 */}
        <View className="bg-gradient-primary p-6 pb-8">
          <Text className="text-3xl font-bold text-white block mb-2">文创·工坊</Text>
          <Text className="text-sm text-white/80 block">定制专属西夏文创</Text>
        </View>

        {/* 分类选择 */}
        <View className="px-4 -mt-4 mb-4">
          <View className="bg-card rounded-2xl p-3 shadow-elegant">
            <ScrollView scrollX className="whitespace-nowrap">
              <View className="flex flex-row gap-2">
                {categories.map((cat) => (
                  <View
                    key={cat.id}
                    className={`rounded-xl px-4 py-2 flex flex-row items-center ${
                      selectedCategory === cat.id ? 'bg-gradient-primary' : 'bg-muted'
                    }`}
                    onClick={() => setSelectedCategory(cat.id)}>
                    <View
                      className={`${cat.icon} text-lg mr-2 ${
                        selectedCategory === cat.id ? 'text-white' : 'text-muted-foreground'
                      }`}
                    />
                    <Text
                      className={`text-sm font-bold ${
                        selectedCategory === cat.id ? 'text-white' : 'text-muted-foreground'
                      }`}>
                      {cat.name}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* DIY流程说明 */}
        <View className="px-4 mb-4">
          <View className="bg-card rounded-2xl p-4 shadow-elegant">
            <View className="flex flex-row items-center mb-3">
              <View className="i-mdi-information text-xl text-primary mr-2" />
              <Text className="text-lg font-bold text-foreground">定制流程</Text>
            </View>
            <View className="flex flex-row items-center justify-between">
              <View className="flex-1 flex flex-col items-center">
                <View className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Text className="text-primary font-bold">1</Text>
                </View>
                <Text className="text-xs text-muted-foreground text-center">选择载体</Text>
              </View>
              <View className="i-mdi-chevron-right text-muted-foreground" />
              <View className="flex-1 flex flex-col items-center">
                <View className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Text className="text-primary font-bold">2</Text>
                </View>
                <Text className="text-xs text-muted-foreground text-center">选择图案</Text>
              </View>
              <View className="i-mdi-chevron-right text-muted-foreground" />
              <View className="flex-1 flex flex-col items-center">
                <View className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Text className="text-primary font-bold">3</Text>
                </View>
                <Text className="text-xs text-muted-foreground text-center">3D预览</Text>
              </View>
              <View className="i-mdi-chevron-right text-muted-foreground" />
              <View className="flex-1 flex flex-col items-center">
                <View className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Text className="text-primary font-bold">4</Text>
                </View>
                <Text className="text-xs text-muted-foreground text-center">提交订单</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 商品列表 */}
        <View className="px-4 pb-6">
          <View className="flex flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-foreground">文创底胚</Text>
            <Text className="text-sm text-muted-foreground">{filteredProducts.length} 件</Text>
          </View>

          {/* ✅ P9级：使用Store status */}
          {status === 'loading' && products.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-12">
              <View className="i-mdi-loading animate-spin text-3xl text-primary mb-2" />
              <Text className="text-muted-foreground">加载中...</Text>
            </View>
          ) : status === 'error' && products.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-alert-circle text-5xl text-destructive mb-3" />
              <Text className="text-foreground font-bold mb-2">加载失败</Text>
              <Text className="text-muted-foreground text-sm mb-4">请检查网络连接</Text>
              <View
                className="bg-primary rounded-lg px-4 py-2"
                onClick={() => loadProducts(true)}>
                <Text className="text-white text-sm">重试</Text>
              </View>
            </View>
          ) : filteredProducts.length === 0 ? (
            <View className="bg-card rounded-2xl p-8 flex flex-col items-center">
              <View className="i-mdi-shopping text-5xl text-muted-foreground mb-3" />
              <Text className="text-muted-foreground">
                {selectedCategory === 'all' ? '暂无商品' : '该分类暂无商品'}
              </Text>
            </View>
          ) : (
            <View className="grid grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <View
                  key={product.id}
                  className="bg-card rounded-2xl overflow-hidden shadow-elegant"
                  onClick={() => viewProduct(product.id)}>
                  {/* 商品图片 */}
                  {product.preview_url && <Image src={product.preview_url} mode="aspectFill" className="w-full h-40" />}

                  {/* 商品信息 */}
                  <View className="p-3">
                    <Text className="text-base font-bold text-foreground block mb-2 line-clamp-1">{product.name}</Text>

                    {product.material && (
                      <Text className="text-xs text-muted-foreground block mb-2">{product.material}</Text>
                    )}

                    <View className="flex flex-row items-center justify-between">
                      <Text className="text-lg font-bold text-primary">¥{product.price}</Text>
                      <View className="bg-primary/10 rounded-lg px-3 py-1">
                        <Text className="text-xs text-primary">定制</Text>
                      </View>
                    </View>

                    {/* 库存提示 */}
                    {product.stock_available !== undefined && (
                      <Text className="text-xs text-muted-foreground mt-2 block">库存: {product.stock_available}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 我的创作入口 */}
        <View className="px-4 pb-6">
          <View
            className="bg-gradient-primary rounded-2xl p-4 flex flex-row items-center"
            onClick={() => Taro.navigateTo({url: '/subpackages/user/pages/my-creations/index'})}>
            <View className="i-mdi-palette text-3xl text-white mr-3" />
            <View className="flex-1">
              <Text className="text-white font-bold block mb-1">使用我的创作</Text>
              <Text className="text-white/80 text-xs block">从AI作品中选择图案</Text>
            </View>
            <View className="i-mdi-chevron-right text-2xl text-white" />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
