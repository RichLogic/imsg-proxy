#!/bin/bash

# 发布到 GitHub 的脚本

set -e

echo "🚀 准备发布到 GitHub..."
echo ""

# 检查是否有未提交的更改
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  警告: 有未提交的更改"
    git status --short
    read -p "是否继续? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 检查 config.json 是否会被提交
if git ls-files --error-unmatch config.json 2>/dev/null; then
    echo "❌ 错误: config.json 在 Git 跟踪中！这不应该发生。"
    echo "请检查 .gitignore 文件"
    exit 1
else
    echo "✅ config.json 已被正确忽略"
fi

# 检查是否有远程仓库
if ! git remote | grep -q origin; then
    echo ""
    echo "📝 请先添加 GitHub 远程仓库:"
    echo "   git remote add origin <your-github-repo-url>"
    echo ""
    read -p "是否现在添加远程仓库? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "请输入 GitHub 仓库 URL: " repo_url
        git remote add origin "$repo_url"
        echo "✅ 远程仓库已添加"
    else
        echo "请手动添加远程仓库后再运行此脚本"
        exit 1
    fi
fi

# 提交更改
echo ""
echo "📦 提交更改..."
git commit -m "Initial commit: iMessage Proxy - Web interface for iMessage on macOS

- FastAPI backend with WebSocket support
- React frontend with Markdown rendering
- Real-time message monitoring and sending
- Contact whitelist configuration
- Full disk access and automation permissions required"

# 推送到 GitHub
echo ""
echo "📤 推送到 GitHub..."
read -p "推送到哪个分支? (默认: main) " branch
branch=${branch:-main}

git push -u origin "$branch"

echo ""
echo "✅ 发布完成！"
echo ""
echo "🔗 仓库地址: $(git remote get-url origin)"
