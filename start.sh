#!/bin/bash

# iMessage Proxy 启动脚本

set -e

echo "🚀 启动 iMessage Proxy..."
echo ""

# 检查前端是否已构建
if [ ! -d "frontend/dist" ]; then
    echo "⚠️  前端未构建，正在安装依赖并构建..."
    cd frontend
    
    # 检查 node_modules 是否存在
    if [ ! -d "node_modules" ]; then
        echo "📦 正在安装前端依赖..."
        npm install
    fi
    
    echo "🔨 正在构建前端..."
    npm run build
    cd ..
    echo "✅ 前端构建完成"
    echo ""
fi

# 启动后端服务
echo "📡 启动后端服务..."
echo "访问地址: http://127.0.0.1:8000"
echo ""
echo "按 Ctrl+C 停止服务"
echo ""

uv run python main.py
