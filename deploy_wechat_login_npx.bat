@echo off
chcp 65001 > nul
echo ============================================================================
echo 🚀 微信登录 Edge Function 部署脚本 (使用 npx)
echo ============================================================================
echo.

echo 📋 项目信息:
echo    - Project URL: https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co
echo    - Project Ref: <YOUR_SUPABASE_PROJECT_REF>
echo    - WeChat AppID: <YOUR_WECHAT_APP_ID>
echo.

echo ============================================================================
echo 第1步: 登录 Supabase
echo ============================================================================
echo 💡 提示: 浏览器将打开，请完成登录授权
echo 💡 使用 npx 方式，无需安装 Supabase CLI
echo.
echo 按任意键继续...
pause >nul
npx supabase login
if %errorlevel% neq 0 (
    echo.
    echo ❌ 登录失败
    echo.
    pause
    exit /b 1
)
echo.
echo ✅ 登录成功
echo.

echo ============================================================================
echo 第2步: 链接到项目
echo ============================================================================
echo 🔗 正在链接到项目 <YOUR_SUPABASE_PROJECT_REF>...
echo 💡 可能需要输入数据库密码（在创建项目时设置的）
echo.
npx supabase link --project-ref <YOUR_SUPABASE_PROJECT_REF>
if %errorlevel% neq 0 (
    echo.
    echo ❌ 链接失败
    echo 💡 请确认：
    echo    1. 数据库密码是否正确
    echo    2. 项目 ID 是否正确: <YOUR_SUPABASE_PROJECT_REF>
    echo.
    pause
    exit /b 1
)
echo.
echo ✅ 项目链接成功
echo.

echo ============================================================================
echo 第3步: 设置环境变量
echo ============================================================================
echo 🔐 设置微信小程序密钥...
echo.
echo [1/2] 设置 WECHAT_APP_ID...
npx supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
if %errorlevel% neq 0 (
    echo ❌ 设置 WECHAT_APP_ID 失败
    pause
    exit /b 1
)
echo ✅ WECHAT_APP_ID 设置成功
echo.

echo [2/2] 设置 WECHAT_APP_SECRET...
npx supabase secrets set WECHAT_APP_SECRET=<YOUR_WECHAT_APP_SECRET>
if %errorlevel% neq 0 (
    echo ❌ 设置 WECHAT_APP_SECRET 失败
    pause
    exit /b 1
)
echo ✅ WECHAT_APP_SECRET 设置成功
echo.

echo ============================================================================
echo 第4步: 部署 Edge Function
echo ============================================================================
echo 📦 正在部署 wechat-login Function...
echo 💡 首次部署可能需要几分钟时间，请耐心等待...
echo.
npx supabase functions deploy wechat-login
if %errorlevel% neq 0 (
    echo.
    echo ❌ 部署失败
    echo 💡 常见问题:
    echo    1. 检查 supabase/functions/wechat-login/index.ts 文件是否存在
    echo    2. 检查网络连接是否正常
    echo    3. 查看上方错误信息
    echo.
    pause
    exit /b 1
)
echo.
echo ✅ 部署成功！
echo.

echo ============================================================================
echo 第5步: 验证部署
echo ============================================================================
echo 📊 查看已部署的 Functions...
echo.
npx supabase functions list
echo.

echo ============================================================================
echo 第6步: 查看环境变量
echo ============================================================================
echo 🔐 已设置的环境变量:
npx supabase secrets list
echo.

echo ============================================================================
echo ✅✅✅ 部署完成！✅✅✅
echo ============================================================================
echo.
echo 🎉 微信登录 Edge Function 已成功部署！
echo.
echo 📝 Function 信息:
echo    - Function Name: wechat-login
echo    - Function URL: https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co/functions/v1/wechat-login
echo    - Status: Active
echo.
echo 📝 下一步操作:
echo    1. 运行 "pnpm dev:weapp" 重新编译小程序
echo    2. 在微信开发者工具中测试登录功能
echo    3. 查看实时日志: npx supabase functions logs wechat-login --follow
echo.
echo 🐛 调试命令:
echo    - 查看日志: npx supabase functions logs wechat-login
echo    - 查看环境变量: npx supabase secrets list
echo    - 重新部署: npx supabase functions deploy wechat-login
echo.
echo 按任意键关闭窗口...
pause >nul
