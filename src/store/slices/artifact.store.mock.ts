/**
 * @file Artifact Store Mock Data
 * @description 用于开发环境的Mock数据（当Supabase不可用时）
 * @author P9架构师
 */

import type {Artifact} from '@/types/database'

/**
 * Mock文物数据
 */
export const MOCK_ARTIFACTS: Artifact[] = [
  {
    id: 'mock-artifact-1',
    name: '西夏文佛经残页',
    model_url: null,
    texture_url: 'https://picsum.photos/400/300?random=1',
    audio_url: null,
    description: '西夏文佛经残页，出土于黑水城遗址，是研究西夏文字和佛教文化的重要实物资料。',
    dynasty: '西夏',
    location: '宁夏银川',
    hotspots: [],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'mock-artifact-2',
    name: '西夏鎏金铜佛',
    model_url: null,
    texture_url: 'https://picsum.photos/400/300?random=2',
    audio_url: null,
    description: '西夏时期的鎏金铜佛造像，工艺精湛，体现了西夏佛教艺术的高超水平。',
    dynasty: '西夏',
    location: '宁夏贺兰山',
    hotspots: [],
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z'
  },
  {
    id: 'mock-artifact-3',
    name: '西夏剔刻花瓷瓶',
    model_url: null,
    texture_url: 'https://picsum.photos/400/300?random=3',
    audio_url: null,
    description: '西夏剔刻花装饰技法的代表作品，釉色青翠，纹饰精美。',
    dynasty: '西夏',
    location: '宁夏灵武',
    hotspots: [],
    created_at: '2024-01-03T00:00:00Z',
    updated_at: '2024-01-03T00:00:00Z'
  },
  {
    id: 'mock-artifact-4',
    name: '西夏黑釉剔刻花碗',
    model_url: null,
    texture_url: 'https://picsum.photos/400/300?random=4',
    audio_url: null,
    description: '西夏瓷器中的珍品，黑釉白花，纹饰流畅自然。',
    dynasty: '西夏',
    location: '宁夏银川',
    hotspots: [],
    created_at: '2024-01-04T00:00:00Z',
    updated_at: '2024-01-04T00:00:00Z'
  },
  {
    id: 'mock-artifact-5',
    name: '西夏文印章',
    model_url: null,
    texture_url: 'https://picsum.photos/400/300?random=5',
    audio_url: null,
    description: '刻有西夏文字的官印，是研究西夏官制和文字的重要文物。',
    dynasty: '西夏',
    location: '宁夏贺兰山',
    hotspots: [],
    created_at: '2024-01-05T00:00:00Z',
    updated_at: '2024-01-05T00:00:00Z'
  }
]

/**
 * 模拟网络延迟
 */
export function mockDelay(ms = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Mock获取文物列表
 */
export async function getMockArtifacts(): Promise<Artifact[]> {
  console.log('[ArtifactStore Mock] 🎭 Using mock data for development')
  console.log('[ArtifactStore Mock] 📦 Preparing 5 Xixia artifacts...')
  await mockDelay(500) // 模拟网络延迟
  console.log('[ArtifactStore Mock] ✅ Mock data ready:', MOCK_ARTIFACTS.length, 'items')
  return MOCK_ARTIFACTS
}
