#!/bin/bash

# iMessage Proxy 启动脚本
# 前端: http://localhost:8200
# 后端: http://localhost:8201

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_PORT=8200
BACKEND_PORT=8201

echo "🚀 启动 iMessage Proxy..."
echo ""

# 检查端口是否被占用
check_port() {
    if lsof -Pi :"$1" -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "❌ 端口 $1 已被占用，请先停止占用该端口的服务"
        return 1
    fi
    return 0
}

check_port $FRONTEND_PORT || exit 1
check_port $BACKEND_PORT || exit 1

# 启动后端
echo "📦 启动后端服务 (端口: $BACKEND_PORT)..."
cd "$SCRIPT_DIR"
"$SCRIPT_DIR/.venv/bin/python" main.py > /tmp/imsg-backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > /tmp/imsg-backend.pid

# 等待后端启动
sleep 2
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ 后端启动失败，请检查日志: /tmp/imsg-backend.log"
    exit 1
fi

echo "✅ 后端已启动 (PID: $BACKEND_PID)"
echo ""

# 启动前端
echo "🎨 启动前端服务 (端口: $FRONTEND_PORT)..."
cd "$SCRIPT_DIR/frontend"
npm run dev > /tmp/imsg-frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > /tmp/imsg-frontend.pid

# 等待前端启动
sleep 3
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "❌ 前端启动失败，请检查日志: /tmp/imsg-frontend.log"
    exit 1
fi

echo "✅ 前端已启动 (PID: $FRONTEND_PID)"
echo ""
echo "========================================"
echo "🎉 iMessage Proxy 启动成功！"
echo ""
echo "📱 前端地址: http://localhost:$FRONTEND_PORT"
echo "🔌 后端地址: http://localhost:$BACKEND_PORT"
echo ""
echo "📋 日志文件:"
echo "   后端: /tmp/imsg-backend.log"
echo "   前端: /tmp/imsg-frontend.log"
echo ""
echo "🛑 停止服务: ./stop.sh"
echo "========================================"
