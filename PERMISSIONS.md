# 权限配置指南

iMessage Proxy 需要以下权限才能正常工作：

## 1. 完全磁盘访问权限 (Full Disk Access)

这是**最重要的权限**，用于读取 Messages 数据库。

### 配置步骤：

1. **打开系统设置**
   - 点击苹果菜单（左上角）→ **系统设置**（或 **系统偏好设置**）
   - 或者按 `⌘ + 空格` 搜索 "系统设置"

2. **进入隐私设置**
   - 点击左侧的 **隐私与安全性**（或 **安全性与隐私**）
   - 在右侧找到 **完全磁盘访问**（Full Disk Access）

3. **添加应用**
   - 点击锁图标 🔒 解锁（需要输入管理员密码）
   - 点击 **+** 按钮添加应用
   - 需要添加以下应用：
     - **Terminal**（如果使用终端运行）
       - 路径：`/Applications/Utilities/Terminal.app`
     - **Cursor**（如果使用 Cursor 运行）
       - 路径：`/Applications/Cursor.app`
     - **iTerm2**（如果使用 iTerm2）
       - 路径：`/Applications/iTerm.app`
     - 或者你使用的其他终端/IDE

4. **重启应用**
   - **重要**：添加权限后，必须**完全退出并重新启动**终端/IDE
   - 关闭所有终端窗口，然后重新打开
   - 或者重启电脑（更保险）

### 验证权限：

运行以下命令检查权限：

```bash
# 检查是否可以访问 Messages 数据库
ls -la ~/Library/Messages/chat.db
```

如果能看到文件列表，说明权限已授予。

## 2. 自动化权限 (Automation)

用于通过 AppleScript 发送消息。

### 配置步骤：

1. **首次运行时授权**
   - 当你第一次运行应用并尝试发送消息时
   - macOS 会自动弹出权限请求对话框
   - 点击 **允许** 或 **好**

2. **手动配置（如果需要）**
   - 打开 **系统设置** → **隐私与安全性**
   - 找到 **自动化**（Automation）
   - 确保以下应用有权限控制 **Messages.app**：
     - Terminal / Cursor / 你使用的终端

### 验证权限：

尝试发送一条测试消息，如果权限未授予，系统会弹出提示。

## 3. 故障排除

### 问题：添加权限后仍然报错

**解决方案：**
1. 确保已**完全退出并重启**终端/IDE（不只是关闭窗口）
2. 检查应用是否在权限列表中，并且开关是**打开**状态
3. 尝试重启电脑
4. 确保 Messages.app 已登录 iMessage

### 问题：找不到 Messages 数据库

**解决方案：**
1. 确保已使用 Messages.app 至少发送或接收过一条消息
2. 检查文件是否存在：`~/Library/Messages/chat.db`
3. 如果文件不存在，打开 Messages.app 并登录 iMessage

### 问题：自动化权限请求没有弹出

**解决方案：**
1. 手动打开 **系统设置** → **隐私与安全性** → **自动化**
2. 找到你的终端应用
3. 确保 **Messages.app** 的权限是开启的

## 4. 快速检查脚本

运行以下命令检查权限状态：

```bash
# 检查数据库访问权限
if [ -r ~/Library/Messages/chat.db ]; then
    echo "✅ 可以读取 Messages 数据库"
else
    echo "❌ 无法读取 Messages 数据库，请授予完全磁盘访问权限"
fi

# 检查 Messages.app 是否运行
if pgrep -x "Messages" > /dev/null; then
    echo "✅ Messages.app 正在运行"
else
    echo "⚠️  Messages.app 未运行，请先打开 Messages.app"
fi
```

## 5. 常见错误信息

- **"Database not found"** → 需要完全磁盘访问权限
- **"Permission denied"** → 需要完全磁盘访问权限，且需要重启终端
- **"this event loop is already running"** → 这是代码问题，不是权限问题
- **"Failed to send message via AppleScript"** → 需要自动化权限

## 6. 注意事项

- ⚠️ **完全磁盘访问权限是最关键的**，没有它应用无法工作
- ⚠️ 添加权限后**必须重启终端/IDE**才能生效
- ⚠️ 确保 Messages.app 已登录 iMessage 账户
- ⚠️ 某些 macOS 版本可能需要重启电脑才能完全生效

## 7. 需要帮助？

如果按照以上步骤操作后仍然无法正常工作，请：

1. 检查终端日志中的详细错误信息
2. 确认 macOS 版本（某些旧版本可能有不同的设置路径）
3. 尝试重启电脑
4. 检查 Messages.app 是否可以正常使用
