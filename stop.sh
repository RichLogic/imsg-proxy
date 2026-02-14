#!/bin/bash

# iMessage Proxy 停止脚本

echo "🛑 停止 iMessage Proxy..."
echo ""

# 停止后端
if [ -f /tmp/imsg-backend.pid ]; then
    BACKEND_PID=$(cat /tmp/imsg-backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        kill $BACKEND_PID 2>/dev/null
        echo "✅ 后端已停止 (PID: $BACKEND_PID)"
    else
        echo "⚠️  后端未运行"
    fi
    rm -f /tmp/imsg-backend.pid
else
    echo "⚠️  未找到后端进程"
fi

# 停止前端
if [ -f /tmp/imsg-frontend.pid ]; then
    FRONTEND_PID=$(cat /tmp/imsg-frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        kill $FRONTEND_PID 2>/dev/null
        echo "✅ 前端已停止 (PID: $FRONTEND_PID)"
    else
        echo "⚠️  前端未运行"
    fi
    rm -f /tmp/imsg-frontend.pid
else
    echo "⚠️  未找到前端进程"
fi

echo ""
echo "🧹 清理完成"
