@echo off
chcp 65001 > nul
echo ============================================================================
echo 🚀 微信登录 Edge Function 部署脚本
echo ============================================================================
echo.

echo 📋 项目信息:
echo    - Project URL: https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co
echo    - Project Ref: <YOUR_SUPABASE_PROJECT_REF>
echo    - WeChat AppID: <YOUR_WECHAT_APP_ID>
echo.

echo ============================================================================
echo 第1步: 检查 Supabase CLI
echo ============================================================================
where supabase >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Supabase CLI 未安装
    echo.
    echo 📦 正在安装 Supabase CLI...
    npm install -g supabase
    if %errorlevel% neq 0 (
        echo ❌ 安装失败，请手动安装: npm install -g supabase
        pause
        exit /b 1
    )
) else (
    echo ✅ Supabase CLI 已安装
)
echo.

echo ============================================================================
echo 第2步: 登录 Supabase
echo ============================================================================
echo 💡 提示: 浏览器将打开，请完成登录授权
echo.
pause
supabase login
if %errorlevel% neq 0 (
    echo ❌ 登录失败
    pause
    exit /b 1
)
echo ✅ 登录成功
echo.

echo ============================================================================
echo 第3步: 链接到项目
echo ============================================================================
echo 🔗 正在链接到项目 <YOUR_SUPABASE_PROJECT_REF>...
supabase link --project-ref <YOUR_SUPABASE_PROJECT_REF>
if %errorlevel% neq 0 (
    echo ❌ 链接失败
    echo 💡 可能需要输入数据库密码（在创建项目时设置的）
    pause
    exit /b 1
)
echo ✅ 项目链接成功
echo.

echo ============================================================================
echo 第4步: 设置环境变量
echo ============================================================================
echo 🔐 设置微信小程序密钥...
supabase secrets set WECHAT_APP_ID=<YOUR_WECHAT_APP_ID>
if %errorlevel% neq 0 (
    echo ❌ 设置 WECHAT_APP_ID 失败
    pause
    exit /b 1
)
echo ✅ WECHAT_APP_ID 设置成功

supabase secrets set WECHAT_APP_SECRET=<YOUR_WECHAT_APP_SECRET>
if %errorlevel% neq 0 (
    echo ❌ 设置 WECHAT_APP_SECRET 失败
    pause
    exit /b 1
)
echo ✅ WECHAT_APP_SECRET 设置成功
echo.

echo ============================================================================
echo 第5步: 部署 Edge Function
echo ============================================================================
echo 📦 正在部署 wechat-login Function...
supabase functions deploy wechat-login
if %errorlevel% neq 0 (
    echo ❌ 部署失败
    pause
    exit /b 1
)
echo ✅ 部署成功！
echo.

echo ============================================================================
echo 第6步: 验证部署
echo ============================================================================
echo 📊 查看已部署的 Functions...
supabase functions list
echo.

echo ============================================================================
echo ✅ 部署完成！
echo ============================================================================
echo.
echo 🎉 微信登录 Edge Function 已成功部署！
echo.
echo 📝 下一步:
echo    1. 运行 "pnpm dev:weapp" 重新编译小程序
echo    2. 在微信开发者工具中测试登录功能
echo    3. 查看日志: supabase functions logs wechat-login --follow
echo.
echo Function URL: https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co/functions/v1/wechat-login
echo.
pause
