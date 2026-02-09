# 发布到 GitHub 指南

## 当前状态

✅ 代码已准备好提交
✅ `config.json` 已被正确忽略（不会泄露隐私）
✅ 所有文件已提交到本地仓库
✅ 远程仓库已配置：`https://github.com/RichLogic/imsg-proxy`

## 发布步骤

### 方式一：使用 HTTPS（需要身份验证）

```bash
git push -u origin master
```

如果提示输入用户名和密码：
- **用户名**：您的 GitHub 用户名
- **密码**：使用 Personal Access Token（不是 GitHub 密码）
  - 创建 Token：GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
  - 需要 `repo` 权限

### 方式二：使用 SSH（推荐）

1. 确保已配置 SSH 密钥：
```bash
# 检查是否有 SSH 密钥
ls -la ~/.ssh/id_rsa.pub

# 如果没有，生成一个
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# 添加到 GitHub
cat ~/.ssh/id_rsa.pub
# 复制输出，添加到 GitHub Settings → SSH and GPG keys
```

2. 更改远程 URL 为 SSH：
```bash
git remote set-url origin git@github.com:RichLogic/imsg-proxy.git
```

3. 推送：
```bash
git push -u origin master
```

### 方式三：使用 GitHub CLI

```bash
# 安装 GitHub CLI（如果还没有）
brew install gh

# 登录
gh auth login

# 推送
git push -u origin master
```

## 验证发布

推送成功后，访问以下 URL 确认：

```
https://github.com/RichLogic/imsg-proxy
```

## 注意事项

- ✅ `config.json` 不会被提交（已在 `.gitignore` 中）
- ✅ 所有隐私信息已清理
- ✅ 示例配置文件 `config.json.example` 已包含在仓库中
