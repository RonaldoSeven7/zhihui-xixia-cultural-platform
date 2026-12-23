/**
 * @file Taro application entry file
 */

import type React from 'react'
import type {PropsWithChildren} from 'react'
import {useEffect} from 'react'
import {useTabBarPageClass} from '@/hooks/useTabBarPageClass'
import {initNetworkMonitor} from '@/store'

import './app.scss'

const App: React.FC = ({children}: PropsWithChildren<unknown>) => {
  useTabBarPageClass()

  // ✅ 初始化Store系统：网络监听
  useEffect(() => {
    initNetworkMonitor()
    console.log('[App] P9级Zustand状态管理系统已启动')
  }, [])

  return children
}

export default App
