# iMessage Proxy

一个轻量级的 iMessage 代理客户端，用于在 macOS 上通过 Web 界面发送和接收 iMessage 消息。

> **注意**：此项目需要 macOS 系统，并且需要授予完全磁盘访问权限才能访问 Messages 数据库。

## 功能特性

- ✅ 通过 Web 界面发送和接收 iMessage
- ✅ 实时消息推送（WebSocket）
- ✅ 支持 Markdown 格式消息（代码高亮、表格等）
- ✅ 联系人白名单配置
- ✅ 历史消息查看
- ✅ 现代化的 React 前端界面

## 系统要求

- macOS（需要访问 Messages 数据库）
- Python 3.11+
- Node.js 18+
- uv（Python 包管理器）

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/YOUR_USERNAME/imsg-proxy.git
cd imsg-proxy
```

> 将 `YOUR_USERNAME` 替换为您的 GitHub 用户名

### 2. 安装依赖

运行自动化设置脚本（推荐）：

```bash
chmod +x setup.sh
./setup.sh
```

脚本会自动：
- 检查并安装 Python 依赖（使用 uv）
- 检查并安装前端依赖（npm）
- 构建前端应用
- 创建配置文件（如果不存在）

或者手动安装：

```bash
# 安装 Python 依赖
uv sync

# 安装前端依赖
cd frontend
npm install
npm run build
cd ..
```

### 3. 配置权限

**重要：必须配置以下权限才能正常使用**

#### 完全磁盘访问权限 (Full Disk Access)

1. 打开 **系统设置** > **隐私与安全性** > **完全磁盘访问**
2. 点击锁图标解锁（需要管理员密码）
3. 添加以下应用：
   - Terminal（如果使用终端运行）
   - Cursor（如果使用 Cursor 运行）
   - 或您使用的 IDE/终端应用
4. **重启终端/IDE** 使权限生效

#### 自动化权限 (Automation)

首次运行时，系统会提示授权：
- 允许应用控制 **Messages.app**
- 点击"允许"即可

### 4. 配置联系人

复制示例配置文件并编辑：

```bash
cp config.json.example config.json
```

然后编辑 `config.json` 文件，添加您要联系的联系人：

```json
{
  "contacts": [
    {
      "id": "+1234567890",
      "name": "联系人名称"
    },
    {
      "id": "friend@example.com",
      "name": "另一个联系人"
    }
  ]
}
```

**注意：**
- `id` 可以是电话号码（格式：+国家代码+号码）或邮箱地址
- `name` 是显示名称，可以自定义
- `config.json` 文件包含隐私信息，不会被提交到 Git 仓库

### 5. 启动应用

#### 方式一：使用启动脚本（推荐）

```bash
./start.sh
```

脚本会自动检查并构建前端，然后启动后端服务。

#### 方式二：手动启动

```bash
# 启动后端
uv run python main.py
```

然后在浏览器中打开：http://127.0.0.1:8000

#### 方式三：开发模式

```bash
# 终端 1: 启动后端（支持热重载）
uv run uvicorn main:app --reload --host 127.0.0.1 --port 8000

# 终端 2: 启动前端开发服务器
cd frontend
npm run dev
```

然后访问：http://localhost:3000（前端会自动代理 API 请求到后端）

## 使用说明

1. **选择联系人**：在左侧联系人列表中选择要聊天的联系人
2. **查看消息**：聊天记录会自动加载并显示
3. **发送消息**：
   - 在底部输入框输入消息
   - 支持 Markdown 格式（代码、表格、列表等）
   - 按 `Enter` 发送，`Shift+Enter` 换行
   - 点击"发送"按钮发送消息
4. **实时接收**：新消息会自动实时显示（通过 WebSocket）

## Markdown 支持

消息支持完整的 Markdown 语法，包括：

- **粗体**、*斜体*
- `行内代码`
- 代码块（带语法高亮）
- 表格
- 列表
- 引用
- 链接
- 图片

示例：

```markdown
这是一条 **Markdown** 消息

- 支持列表
- 支持代码高亮

```python
def hello():
    print("Hello, World!")
```

| 列1 | 列2 |
|-----|-----|
| 数据1 | 数据2 |
```

## 项目结构

```
imsg-proxy/
├── main.py                 # FastAPI 后端主应用
├── imessage_service.py     # iMessage 服务封装
├── config.json.example     # 联系人配置示例文件
├── config.json             # 联系人配置文件（需要自己创建，不会被提交到 Git）
├── pyproject.toml          # Python 项目配置
├── setup.sh                # 自动化设置脚本
├── start.sh                # 快速启动脚本
├── check_permissions.sh    # 权限检查脚本
├── PERMISSIONS.md          # 权限配置详细说明
├── README.md               # 本文件
└── frontend/               # React 前端
    ├── src/
    │   ├── App.jsx         # 主应用组件
    │   ├── components/     # 组件目录
    │   └── ...
    ├── package.json
    └── vite.config.js
```

## API 接口

### GET /api/contacts
获取联系人列表

### GET /api/messages/{contact_id}?limit=100
获取指定联系人的历史消息

### POST /api/send
发送消息
```json
{
  "contact_id": "+1234567890",
  "text": "消息内容"
}
```

### WebSocket /ws
实时接收新消息推送

## 权限配置

**重要：应用需要以下权限才能正常工作**

### 1. 完全磁盘访问权限（必需）

1. 打开 **系统设置** → **隐私与安全性** → **完全磁盘访问**
2. 点击锁图标解锁（需要管理员密码）
3. 点击 **+** 添加以下应用：
   - Terminal.app（如果使用终端）
   - Cursor.app（如果使用 Cursor）
   - 或你使用的其他终端/IDE
4. **重要**：完全退出并重启终端/IDE

### 2. 自动化权限（发送消息时需要）

首次发送消息时，系统会自动弹出权限请求，点击"允许"即可。

详细说明请查看 [PERMISSIONS.md](./PERMISSIONS.md)

快速检查权限：
```bash
./check_permissions.sh
```

## 故障排除

### 问题：无法读取消息数据库

**解决方案：**
1. 确保已授予"完全磁盘访问权限"
2. **完全退出并重启终端/IDE**（不只是关闭窗口）
3. 确保 Messages.app 已登录 iMessage
4. 运行 `./check_permissions.sh` 检查权限状态

### 问题：无法发送消息

**解决方案：**
1. 确保已授予"自动化权限"
2. 检查联系人 ID 格式是否正确（电话号码需要包含国家代码）
3. 查看终端日志获取详细错误信息

### 问题：WebSocket 连接失败

**解决方案：**
1. 确保后端服务正在运行
2. 检查防火墙设置
3. 查看浏览器控制台错误信息

### 问题：前端页面无法加载

**解决方案：**
1. 确保已运行 `npm run build` 构建前端
2. 检查后端是否正在运行
3. 查看浏览器控制台错误信息

## 技术栈

- **后端**: FastAPI, uvicorn, imessage-monitor
- **前端**: React, Vite, marked.js, highlight.js
- **实时通信**: WebSocket

## 开发

### 项目结构

- `main.py` - FastAPI 后端主应用
- `imessage_service.py` - iMessage 服务封装
- `frontend/` - React 前端应用
- `config.json.example` - 配置文件示例（复制为 `config.json` 使用）

### 添加依赖

```bash
# Python 依赖
uv add <package-name>

# 前端依赖
cd frontend
npm install <package-name>
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 发布到 GitHub

项目已准备好发布。使用以下命令：

```bash
# 添加远程仓库（如果还没有）
git remote add origin https://github.com/YOUR_USERNAME/imsg-proxy.git

# 推送到 GitHub
git push -u origin main
```

或者使用自动化脚本：

```bash
./publish.sh
```

## 注意事项

- 此应用仅用于个人使用，请遵守相关法律法规
- 消息数据存储在本地，不会上传到任何服务器
- 需要 macOS 系统才能使用
- 首次使用需要配置系统权限
- **隐私保护**：`config.json` 文件包含联系人信息，不会被提交到 Git 仓库
- 请确保在发布前检查 `.gitignore` 文件，确保隐私文件已被忽略
