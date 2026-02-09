#!/bin/bash

# 权限检查脚本

echo "🔍 检查 iMessage Proxy 权限状态..."
echo "================================"
echo ""

# 检查操作系统
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ 错误: 此应用只能在 macOS 上运行"
    exit 1
fi

echo "✅ 检测到 macOS 系统"
echo ""

# 检查 Messages 数据库访问权限
echo "1. 检查 Messages 数据库访问权限..."
if [ -r ~/Library/Messages/chat.db ]; then
    echo "   ✅ 可以读取 Messages 数据库"
    db_size=$(ls -lh ~/Library/Messages/chat.db | awk '{print $5}')
    echo "   📊 数据库大小: $db_size"
else
    echo "   ❌ 无法读取 Messages 数据库"
    echo "   💡 解决方案:"
    echo "      1. 打开 系统设置 > 隐私与安全性 > 完全磁盘访问"
    echo "      2. 添加 Terminal/Cursor/你使用的终端应用"
    echo "      3. 完全退出并重启终端"
fi
echo ""

# 检查 Messages.app 是否运行
echo "2. 检查 Messages.app 状态..."
if pgrep -x "Messages" > /dev/null; then
    echo "   ✅ Messages.app 正在运行"
else
    echo "   ⚠️  Messages.app 未运行"
    echo "   💡 建议: 打开 Messages.app 并确保已登录 iMessage"
fi
echo ""

# 检查当前终端应用
echo "3. 检查当前终端应用..."
if [ -n "$TERM_PROGRAM" ]; then
    echo "   当前终端: $TERM_PROGRAM"
else
    # 尝试检测终端
    if [ -n "$ITERM_SESSION_ID" ]; then
        echo "   当前终端: iTerm2"
    elif [ "$TERM" == "xterm-256color" ]; then
        echo "   当前终端: Terminal.app (可能)"
    else
        echo "   当前终端: 未知"
    fi
fi
echo ""

# 检查 Python 和 uv
echo "4. 检查开发环境..."
if command -v python3 &> /dev/null; then
    python_version=$(python3 --version)
    echo "   ✅ Python: $python_version"
else
    echo "   ❌ Python 未安装"
fi

if command -v uv &> /dev/null; then
    uv_version=$(uv --version)
    echo "   ✅ uv: $uv_version"
else
    echo "   ❌ uv 未安装"
fi
echo ""

# 总结
echo "================================"
echo "📝 权限配置步骤:"
echo ""
echo "1. 打开 系统设置 > 隐私与安全性 > 完全磁盘访问"
echo "2. 点击锁图标解锁（需要管理员密码）"
echo "3. 点击 + 添加以下应用:"
echo "   - Terminal.app (/Applications/Utilities/Terminal.app)"
echo "   - Cursor.app (/Applications/Cursor.app)"
echo "   - 或你使用的其他终端/IDE"
echo "4. 确保开关是打开状态"
echo "5. 完全退出并重启终端/IDE"
echo ""
echo "💡 提示: 添加权限后必须重启终端才能生效！"
echo ""
