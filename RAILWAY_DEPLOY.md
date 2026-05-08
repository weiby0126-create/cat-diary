# 🐱 猫咪日记 - Railway 部署指南

## 什么是 Railway？

Railway 是一个免费的云平台，可以让你快速将应用部署到公网，无需配置服务器。

**免费额度**：
- 每月 500 小时运行时间
- 1GB 内存
- 足够个人使用

---

## 🚀 部署步骤（10分钟完成）

### 第一步：创建 GitHub 仓库

1. 打开 https://github.com 并登录（没有账号需要先注册）

2. 点击右上角 **"+"** → **"New repository"**

3. 填写信息：
   - Repository name: `cat-diary`
   - Description: `猫咪日记 - 记录我们的小可爱`
   - 选择 **Private**（私有）
   - ✅ 勾选 "Add a README file"

4. 点击 **"Create repository"**

5. 在你的电脑上，上传代码到这个仓库：

```bash
cd /workspace
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/cat-diary.git
git push -u origin main
```

⚠️ **注意**：上传前建议创建 `.gitignore` 文件，排除不需要的文件：

```bash
cat > .gitignore << 'EOF'
node_modules
dist
.DS_Store
*.log
.env
data/*.db
EOF
```

---

### 第二步：连接 Railway

1. 打开 https://railway.app 并登录
   - 推荐使用 GitHub 账号登录

2. 点击 **"New Project"**

3. 选择 **"Deploy from GitHub repo"**

4. 搜索并选择你刚创建的 `cat-diary` 仓库

5. Railway 会自动检测项目类型

---

### 第三步：配置环境变量

1. 在 Railway 项目页面，点击 **"Variables"** 标签

2. 添加以下变量（点击 + Add Variable）：

```
NODE_ENV = production
PORT = 8080
JWT_SECRET = 你的随机密钥（可以用这个网站生成：https://randomkeygen.com/）
```

---

### 第四步：部署

1. Railway 会自动开始部署

2. 等待 2-3 分钟，看到绿色的 ✅ 表示部署成功

3. 点击 **"Settings"** → **"Networking"**

4. 点击 **"Generate Domain"** 生成公网地址

5. 获得一个类似 `https://cat-diary.up.railway.app` 的链接

🎉 **完成！把这个链接分享给老婆就可以一起用了！**

---

## 📱 使用流程

1. 老婆打开链接，注册一个新账号（如 `wife`）

2. 你登录后，进入「管理」页面

3. 点击「邀请家人一起记录」

4. 输入老婆的用户名 `wife`，点击添加

5. 老婆登录后就能看到你添加的所有猫咪和照片了！

---

## ⚠️ 注意事项

### 免费额度限制
- Railway 免费版每月只有 500 小时（约 20 天）
- 如果应用长期不用会自动休眠
- 下次访问时会自动唤醒

### 数据持久化
- Railway 免费版的磁盘空间有限
- 建议定期备份数据库

### 备份数据库
```bash
# 在 Railway 控制台，点击你的项目
# 进入 "Deployments" → 最新的部署
# 点击 "Logs" 查看运行日志
```

---

## 🔧 常见问题

### Q: 部署失败怎么办？
A: 检查以下内容：
- 环境变量是否正确设置
- 端口是否设置为 8080
- 查看 Railway 的部署日志

### Q: 应用访问很慢？
A: 免费版的资源有限，建议只在测试时使用

### Q: 如何更新应用？
A: 更新 GitHub 仓库代码，Railway 会自动重新部署

---

## 🎯 下一步（可选）

如果测试版用得不错，可以考虑：
- 购买域名并绑定
- 升级到付费版获得更好的性能
- 迁移到阿里云/腾讯云等国内平台（访问更快）
