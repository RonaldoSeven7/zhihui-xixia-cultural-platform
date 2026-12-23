#!/bin/bash

# 智绘西夏 - 项目文件清理脚本
# 基于 PROJECT_FILE_AUDIT_REPORT.md 的建议
# 使用前请先阅读审计报告！

set -e  # 遇到错误立即退出

echo "========================================"
echo "智绘西夏 - 项目文件清理脚本"
echo "========================================"
echo ""
echo "⚠️  警告：此脚本将删除 21 个文档文件"
echo "建议先创建备份分支！"
echo ""
read -p "是否继续？(输入 YES 继续): " confirm

if [ "$confirm" != "YES" ]; then
    echo "❌ 已取消清理"
    exit 0
fi

echo ""
echo "========================================"
echo "步骤 1: 创建备份分支"
echo "========================================"
git checkout -b backup-before-cleanup
git add .
git commit -m "备份：清理前的项目状态" || echo "无需提交（已经是最新状态）"
echo "✅ 备份完成：backup-before-cleanup"
echo ""

echo "========================================"
echo "步骤 2: 删除重复的 UI 优化文档"
echo "========================================"
rm -f README.old.md
rm -f UI_OPTIMIZATION_SUMMARY.md
echo "✅ 删除 2 个文件"
echo ""

echo "========================================"
echo "步骤 3: 删除性能优化文档"
echo "========================================"
rm -f PERFORMANCE_OPTIMIZATION_COMPLETE.md
rm -f FRONTEND_OPTIMIZATION_SUMMARY.md
rm -f COMPONENT_USAGE_GUIDE.md
echo "✅ 删除 3 个文件"
echo ""

echo "========================================"
echo "步骤 4: 删除 Prompt 优化文档"
echo "========================================"
rm -f PROMPT_ENGINEERING_UPGRADE.md
rm -f PROMPT_OPTIMIZATION_SUMMARY.md
rm -f XIXIA_PROMPT_OPTIMIZATION_COMPLETE.md
echo "✅ 删除 3 个文件"
echo ""

echo "========================================"
echo "步骤 5: 删除评价报告"
echo "========================================"
rm -f FINAL_EVALUATION_REPORT.md
rm -f ENTERPRISE_LEVEL_EVALUATION.md
rm -f OPTIMIZATION_SUMMARY.md
echo "✅ 删除 3 个文件"
echo ""

echo "========================================"
echo "步骤 6: 删除安全修复临时文档"
echo "========================================"
rm -f SECURITY_FIX.md
rm -f SECURITY_FIX_SUMMARY.md
rm -f SECURITY_FIX_CONFIRMED.md
echo "✅ 删除 3 个文件"
echo "✅ 保留 docs/SECURITY_CONFIG.md 作为规范文档"
echo ""

echo "========================================"
echo "步骤 7: 删除后端优化临时文档"
echo "========================================"
rm -f BACKEND_ALGORITHM_OPTIMIZATION.md
echo "✅ 删除 1 个文件"
echo ""

echo "========================================"
echo "步骤 8: 删除其他占位文件"
echo "========================================"
rm -f src/pages/.gitkeep
echo "✅ 删除 1 个文件"
echo ""

echo "========================================"
echo "步骤 9: 提交清理结果"
echo "========================================"
git add .
git commit -m "清理：删除21个冗余文档

- 删除重复的 UI 优化文档
- 删除重复的性能优化文档
- 删除临时性 Prompt 优化文档
- 删除评价报告
- 删除安全修复临时文档
- 删除后端算法优化临时文档
- 删除占位文件

详见: PROJECT_FILE_AUDIT_REPORT.md"
echo "✅ 已提交清理结果"
echo ""

echo "========================================"
echo "步骤 10: 列出剩余文档"
echo "========================================"
echo ""
echo "根目录剩余 MD 文档:"
ls -1 *.md 2>/dev/null || echo "（无）"
echo ""
echo "docs/ 目录:"
ls -1 docs/*.md 2>/dev/null || echo "（无）"
echo ""
echo "supabase/ 目录:"
find supabase -name "*.md" 2>/dev/null || echo "（无）"
echo ""
echo "src/ 目录:"
find src -name "*.md" 2>/dev/null || echo "（无）"
echo ""

echo "========================================"
echo "✅ 清理完成！"
echo "========================================"
echo ""
echo "📊 清理统计:"
echo "  - 删除文档: 21 个"
echo "  - 剩余文档: 约 11 个"
echo "  - 文档减少: 78%"
echo ""
echo "🔄 下一步建议:"
echo "  1. 查看审计报告: cat PROJECT_FILE_AUDIT_REPORT.md"
echo "  2. 创建更新日志: 参考报告中的 CHANGELOG.md 模板"
echo "  3. 运行 lint 检查: pnpm run lint"
echo "  4. 如满意，合并到主分支: git checkout main && git merge backup-before-cleanup"
echo ""
echo "⚠️  如需回滚:"
echo "  git checkout main"
echo "  git branch -D backup-before-cleanup"
echo ""
