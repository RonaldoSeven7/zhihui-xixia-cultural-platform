import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'
import type {UploadFileInput, UploadResult} from '@/types/database'

const BUCKET_CREATIONS = 'app-95d0cp3vk7wh_creations_images'
const BUCKET_UPLOADS = 'app-95d0cp3vk7wh_uploads_images'

// 生成唯一文件名
function generateFileName(originalPath: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  const ext = originalPath.split('.').pop() || 'jpg'
  return `${timestamp}_${random}.${ext}`
}

// 获取公开URL
export function getPublicUrl(bucket: string, path: string): string {
  // 如果已经是完整URL,直接返回
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  const {data} = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

// 上传文件到Supabase Storage
export async function uploadFile(file: UploadFileInput, bucket: string = BUCKET_UPLOADS): Promise<UploadResult> {
  try {
    const fileName = file.name || generateFileName(file.path)

    // 检查文件名是否包含中文
    if (/[\u4e00-\u9fa5]/.test(fileName)) {
      return {
        success: false,
        error: '文件名不能包含中文字符,请使用英文和数字'
      }
    }

    // 检查文件大小 (10MB限制)
    if (file.size > 10 * 1024 * 1024) {
      return {
        success: false,
        error: '文件大小不能超过10MB'
      }
    }

    // ✅ P9级类型定义：根据环境选择上传方式
    type FileContent = File | {tempFilePath: string} | Blob

    let fileContent: FileContent

    if (file.originalFileObj) {
      // H5环境: 使用File对象
      fileContent = file.originalFileObj
    } else {
      // 小程序环境: 使用临时文件路径
      fileContent = {tempFilePath: file.path}
    }

    const {data, error} = await supabase.storage.from(bucket).upload(fileName, fileContent, {
      cacheControl: '3600',
      upsert: false
    })

    if (error) {
      console.error('上传文件失败:', error)
      return {
        success: false,
        error: error.message
      }
    }

    return {
      success: true,
      data: {
        path: data.path,
        fullPath: data.fullPath,
        publicUrl: getPublicUrl(bucket, data.path)
      }
    }
  } catch (error) {
    console.error('上传文件异常:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : '上传失败'
    }
  }
}

// 上传AI作品图片
export async function uploadCreationImage(file: UploadFileInput): Promise<UploadResult> {
  return uploadFile(file, BUCKET_CREATIONS)
}

// 上传用户参考图片
export async function uploadReferenceImage(file: UploadFileInput): Promise<UploadResult> {
  return uploadFile(file, BUCKET_UPLOADS)
}

// 批量上传文件
export async function uploadMultipleFiles(
  files: UploadFileInput[],
  bucket: string = BUCKET_UPLOADS
): Promise<UploadResult[]> {
  const results: UploadResult[] = []

  for (const file of files) {
    const result = await uploadFile(file, bucket)
    results.push(result)
  }

  return results
}

// 删除文件
export async function deleteFile(path: string, bucket: string = BUCKET_UPLOADS): Promise<boolean> {
  try {
    const {error} = await supabase.storage.from(bucket).remove([path])

    if (error) {
      console.error('删除文件失败:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('删除文件异常:', error)
    return false
  }
}

// 图片压缩 (小程序环境)
export async function compressImage(imagePath: string, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    if (Taro.getEnv() === Taro.ENV_TYPE.WEB) {
      // H5环境不压缩
      resolve(imagePath)
    } else {
      // 小程序环境压缩
      Taro.compressImage({
        src: imagePath,
        quality: quality * 100,
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: (error) => {
          console.warn('图片压缩失败,使用原图:', error)
          resolve(imagePath)
        }
      })
    }
  })
}

// 图片转Base64 (用于AI接口)
export async function imageToBase64(imagePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
        // 小程序环境
        const fs = Taro.getFileSystemManager()
        fs.readFile({
          filePath: imagePath,
          encoding: 'base64',
          success: (res) => {
            const extension = imagePath.split('.').pop()?.toLowerCase()
            const mimeTypeMap: Record<string, string> = {
              png: 'image/png',
              jpg: 'image/jpeg',
              jpeg: 'image/jpeg',
              gif: 'image/gif',
              webp: 'image/webp',
              bmp: 'image/bmp'
            }
            const mimeType = mimeTypeMap[extension || 'jpeg'] || 'image/jpeg'
            const base64String = `data:${mimeType};base64,${res.data}`
            resolve(base64String)
          },
          fail: (error) => {
            console.error('读取图片文件失败:', error)
            reject(new Error('图片转换失败'))
          }
        })
      } else {
        // H5环境
        if (imagePath.startsWith('data:')) {
          resolve(imagePath)
          return
        }

        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')
            canvas.width = img.width
            canvas.height = img.height
            ctx?.drawImage(img, 0, 0)
            const base64String = canvas.toDataURL('image/jpeg', 0.8)
            resolve(base64String)
          } catch (error) {
            console.error('Canvas转换失败:', error)
            reject(new Error('图片处理失败'))
          }
        }
        img.onerror = () => {
          reject(new Error('图片加载失败'))
        }
        img.src = imagePath
      }
    } catch (error) {
      console.error('图片转base64出错:', error)
      reject(new Error('图片处理失败'))
    }
  })
}
