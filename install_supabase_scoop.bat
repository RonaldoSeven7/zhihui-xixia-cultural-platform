@echo off
chcp 65001 > nul
echo ============================================================================
echo 📦 使用 Scoop 安装 Supabase CLI
echo ============================================================================
echo.

echo 检查 Scoop 是否已安装...
where scoop >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Scoop 未安装
    echo.
    echo 📥 正在安装 Scoop...
    echo 💡 这可能需要几分钟时间
    echo.
    powershell -Command "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force"
    powershell -Command "irm get.scoop.sh | iex"
    if %errorlevel% neq 0 (
        echo ❌ Scoop 安装失败
        echo.
        echo 💡 请手动访问 https://scoop.sh 查看安装说明
        pause
        exit /b 1
    )
) else (
    echo ✅ Scoop 已安装
)
echo.

echo 📦 正在安装 Supabase CLI...
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
if %errorlevel% neq 0 (
    echo ❌ 安装失败
    pause
    exit /b 1
)
echo.

echo ✅ Supabase CLI 安装成功！
echo.
echo 验证安装:
supabase --version
echo.
echo 📝 下一步: 运行 deploy_wechat_login.bat 进行部署
echo.
pause
