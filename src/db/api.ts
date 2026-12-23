import {supabase} from '@/client/supabase'
import type {Artifact, Creation, Order, Product, Profile, Refund} from '@/types/database'

// ==================== Profiles API ====================

type CreationWithOptionalProfile = Creation & {
  profiles: Pick<Profile, 'id' | 'nickname' | 'avatar_url'> | null
}

async function appendProfilesToCreations(creations: Creation[]): Promise<CreationWithOptionalProfile[]> {
  if (!creations.length) {
    return []
  }

  const userIds = [...new Set(creations.map((item) => item.user_id).filter(Boolean))]

  if (!userIds.length) {
    return creations.map((item) => ({...item, profiles: null}))
  }

  const {data: profiles, error} = await supabase.from('profiles').select('id, nickname, avatar_url').in('id', userIds)

  if (error) {
    console.error('批量获取作者信息失败:', error)
    return creations.map((item) => ({...item, profiles: null}))
  }

  const profileMap = new Map(
    (profiles || []).map((profile) => [profile.id, profile as Pick<Profile, 'id' | 'nickname' | 'avatar_url'>])
  )

  return creations.map((item) => ({
    ...item,
    profiles: profileMap.get(item.user_id) || null
  }))
}

export async function getProfile(userId: string) {
  const {data, error} = await supabase.from('profiles').select('*').eq('id', userId).single()

  if (error) {
    console.error('获取用户档案失败:', error)
    return null
  }

  return data as Profile
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const {data, error} = await supabase.from('profiles').update(updates).eq('id', userId).select().maybeSingle()

  if (error) {
    console.error('更新用户档案失败:', error)
    throw error
  }

  return data as Profile
}

export async function updateProfileOpenid(userId: string, openid: string) {
  const {data, error} = await supabase.from('profiles').update({openid}).eq('id', userId).select().maybeSingle()

  if (error) {
    console.error('更新openid失败:', error)
    throw error
  }

  return data as Profile
}

// ==================== Artifacts API ====================

export async function getArtifacts() {
  const {data, error} = await supabase.from('artifacts').select('*').order('created_at', {ascending: false})

  if (error) {
    console.error('获取文物列表失败:', error)
    // ✅ 抛出错误，让Store层可以捕获并使用Mock降级
    throw new Error(`获取文物列表失败: ${error.message}`)
  }

  return data as Artifact[]
}

export async function getArtifact(id: string) {
  const {data, error} = await supabase.from('artifacts').select('*').eq('id', id).single()

  if (error) {
    console.error('获取文物详情失败:', error)
    return null
  }

  return data as Artifact
}

// ==================== Creations API ====================

export async function getPublicCreations(limit = 20, offset = 0) {
  const {data, error} = await supabase
    .from('creations')
    .select('*')
    .eq('is_public', true)
    .order('created_at', {ascending: false})
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('获取公开作品失败:', error)
    // ✅ 抛出错误，让Store层可以捕获并使用Mock降级
    throw new Error(`获取公开作品失败: ${error.message}`)
  }

  return appendProfilesToCreations((data || []) as Creation[])
}

export async function getUserCreations(userId: string) {
  const {data, error} = await supabase
    .from('creations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取用户作品失败:', error)
    // ✅ 抛出错误，让Store层可以捕获并使用Mock降级
    throw new Error(`获取用户作品失败: ${error.message}`)
  }

  return data as Creation[]
}

export async function getCreation(id: string) {
  const {data, error} = await supabase
    .from('creations')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('获取作品详情失败:', error)
    return null
  }

  const [creation] = await appendProfilesToCreations([data as Creation])
  return creation || null
}

export async function createCreation(creation: Omit<Creation, 'id' | 'created_at' | 'likes_count'>) {
  const {data, error} = await supabase.from('creations').insert(creation).select().maybeSingle()

  if (error) {
    console.error('创建作品失败:', error)
    throw error
  }

  return data as Creation
}

export async function updateCreation(id: string, updates: Partial<Creation>) {
  const {data, error} = await supabase.from('creations').update(updates).eq('id', id).select().maybeSingle()

  if (error) {
    console.error('更新作品失败:', error)
    throw error
  }

  return data as Creation
}

export async function deleteCreation(id: string) {
  const {error} = await supabase.from('creations').delete().eq('id', id)

  if (error) {
    console.error('删除作品失败:', error)
    throw error
  }
}

// ==================== Creation Likes API ====================

export async function likeCreation(userId: string, creationId: string) {
  const {error} = await supabase.from('creation_likes').insert({user_id: userId, creation_id: creationId})

  if (error) {
    console.error('点赞失败:', error)
    throw error
  }
}

export async function unlikeCreation(userId: string, creationId: string) {
  const {error} = await supabase.from('creation_likes').delete().eq('user_id', userId).eq('creation_id', creationId)

  if (error) {
    console.error('取消点赞失败:', error)
    throw error
  }
}

export async function checkIfLiked(userId: string, creationId: string) {
  const {data, error} = await supabase
    .from('creation_likes')
    .select('*')
    .eq('user_id', userId)
    .eq('creation_id', creationId)

  if (error) {
    console.error('检查点赞状态失败:', error)
    return false
  }

  return data && data.length > 0
}

// ==================== Products API ====================

export async function getProducts() {
  const {data, error} = await supabase.from('products').select('*').order('created_at', {ascending: false})

  if (error) {
    console.error('获取商品列表失败:', error)
    // ✅ 抛出错误，让Store层可以捕获并使用Mock降级
    throw new Error(`获取商品列表失败: ${error.message}`)
  }

  return data as Product[]
}

export async function getProduct(id: string) {
  const {data, error} = await supabase.from('products').select('*').eq('id', id).single()

  if (error) {
    console.error('获取商品详情失败:', error)
    return null
  }

  return data as Product
}

// ==================== Orders API ====================

export async function getUserOrders(userId: string) {
  const {data, error} = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取订单列表失败:', error)
    // ✅ 抛出错误（但UserStore的updateStats有try-catch处理）
    throw new Error(`获取订单列表失败: ${error.message}`)
  }

  return data as Order[]
}

export async function getOrder(orderNo: string) {
  const {data, error} = await supabase.from('orders').select('*').eq('order_no', orderNo).single()

  if (error) {
    console.error('获取订单详情失败:', error)
    return null
  }

  return data as Order
}

// ==================== Refunds API ====================

export async function createRefund(
  refund: Omit<
    Refund,
    'id' | 'created_at' | 'updated_at' | 'version' | 'refund_no' | 'wechat_refund_id' | 'completed_at'
  >
) {
  const {data, error} = await supabase.from('refunds').insert(refund).select().maybeSingle()

  if (error) {
    console.error('创建退款申请失败:', error)
    throw error
  }

  return data as Refund
}

export async function getUserRefunds(userId: string) {
  const {data, error} = await supabase
    .from('refunds')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取退款列表失败:', error)
    return []
  }

  return data as Refund[]
}

export async function getPendingRefunds() {
  const {data, error} = await supabase
    .from('refunds')
    .select('*, orders(*)')
    .eq('status', 'pending_review')
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取待审核退款失败:', error)
    return []
  }

  return data
}

export async function getAllRefunds() {
  const {data, error} = await supabase.from('refunds').select('*, orders(*)').order('created_at', {ascending: false})

  if (error) {
    console.error('获取所有退款失败:', error)
    return []
  }

  return data
}

// ==================== RPC Functions ====================

export async function getRefundableAmount(orderNo: string, itemIndex: number) {
  const {data, error} = await supabase.rpc('get_refundable_amount', {
    p_order_no: orderNo,
    p_item_index: itemIndex
  })

  if (error) {
    console.error('获取可退款金额失败:', error)
    return 0
  }

  return data as number
}
