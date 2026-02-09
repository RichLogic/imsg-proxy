#!/bin/bash

# iMessage Proxy 设置脚本
# 此脚本将帮助您设置项目并配置必要的权限

set -e

echo "🚀 iMessage Proxy 设置脚本"
echo "================================"
echo ""

# 检查操作系统
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ 错误: 此应用只能在 macOS 上运行"
    exit 1
fi

echo "✅ 检测到 macOS 系统"
echo ""

# 检查 uv 是否安装
if ! command -v uv &> /dev/null; then
    echo "❌ 错误: 未找到 uv"
    echo "请先安装 uv: curl -LsSf https://astral.sh/uv/install.sh | sh"
    exit 1
fi

echo "✅ 检测到 uv"
echo ""

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js"
    echo "请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

echo "✅ 检测到 Node.js"
echo ""

# 安装 Python 依赖
echo "📦 正在安装 Python 依赖..."
uv sync
echo "✅ Python 依赖安装完成"
echo ""

# 安装前端依赖
echo "📦 正在安装前端依赖..."
cd frontend
npm install
cd ..
echo "✅ 前端依赖安装完成"
echo ""

# 构建前端
echo "🔨 正在构建前端..."
cd frontend
npm run build
cd ..
echo "✅ 前端构建完成"
echo ""

# 检查配置文件
if [ ! -f "config.json" ]; then
    if [ -f "config.json.example" ]; then
        echo "⚠️  配置文件 config.json 不存在，正在从示例文件创建..."
        cp config.json.example config.json
        echo "✅ 已创建 config.json，请编辑此文件添加您的联系人"
    else
        echo "⚠️  配置文件 config.json 不存在，请手动创建"
    fi
else
    echo "✅ 配置文件已存在"
fi
echo ""

# 权限检查
echo "🔐 权限配置说明"
echo "================================"
echo ""
echo "此应用需要以下权限才能正常工作:"
echo ""
echo "1. 完全磁盘访问权限 (Full Disk Access)"
echo "   - 打开 系统设置 > 隐私与安全性 > 完全磁盘访问"
echo "   - 添加以下应用:"
echo "     • Terminal (如果使用终端运行)"
echo "     • Cursor (如果使用 Cursor 运行)"
echo "     • 或您使用的 IDE/终端应用"
echo ""
echo "2. 自动化权限 (Automation)"
echo "   - 首次运行时，系统会提示授权"
echo "   - 允许应用控制 Messages.app"
echo ""
echo "⚠️  重要提示:"
echo "   - 添加权限后，需要重启终端/IDE 才能生效"
echo "   - 如果遇到权限问题，请检查系统设置中的权限配置"
echo ""

# 询问是否打开系统设置
read -p "是否现在打开系统设置配置权限? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "正在打开系统设置..."
    open "x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles"
    echo ""
    echo "请在系统设置中配置权限，然后按任意键继续..."
    read -n 1 -s
fi

echo ""
echo "✅ 设置完成！"
echo ""
echo "📝 使用说明:"
echo "================================"
echo ""
echo "1. 编辑 config.json 配置联系人:"
echo "   {"
echo "     \"contacts\": ["
echo "       {"
echo "         \"id\": \"+1234567890\","
echo "         \"name\": \"联系人名称\""
echo "       }"
echo "     ]"
echo "   }"
echo ""
echo "2. 启动后端服务:"
echo "   uv run python main.py"
echo ""
echo "   或者使用 uvicorn:"
echo "   uv run uvicorn main:app --reload"
echo ""
echo "3. 在浏览器中打开:"
echo "   http://127.0.0.1:8000"
echo ""
echo "4. 开发模式 (前端热重载):"
echo "   在另一个终端运行:"
echo "   cd frontend && npm run dev"
echo "   然后访问: http://localhost:3000"
echo ""
echo "🎉 祝使用愉快！"
