# 🐱 猫咪日记 - 部署指南

## 快速部署到 Linux 服务器

### 方式一：一键部署脚本

```bash
# 1. 上传项目到服务器后，进入项目目录
cd /path/to/cat-diary

# 2. 添加执行权限
chmod +x deploy.sh

# 3. 运行部署脚本
./deploy.sh
```

### 方式二：手动部署

```bash
# 1. 安装 Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. 安装 SQLite3 开发依赖
sudo apt-get install -y build-essential python3

# 3. 进入项目目录
cd /path/to/cat-diary

# 4. 安装依赖
npm install

# 5. 构建前端
npm run build

# 6. 启动服务器
NODE_ENV=production PORT=3000 npm run start:server
```

## 使用 PM2 守护进程（推荐生产环境）

```bash
# 1. 全局安装 PM2
npm install -g pm2

# 2. 启动应用
NODE_ENV=production PORT=3000 pm2 start npm --name "cat-diary" -- start:server

# 3. 设置开机自启
pm2 startup
pm2 save

# 4. 查看状态
pm2 list
pm2 logs cat-diary
```

## 使用 Docker 部署

### Dockerfile
```dockerfile
FROM node:18-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    python3 \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "mkdir -p data && NODE_ENV=production node node_modules/.bin/tsx src/server/index.ts"]
```

### 构建和运行
```bash
# 构建镜像
docker build -t cat-diary .

# 运行容器
docker run -d -p 3000:3000 -v $(pwd)/data:/app/data --name cat-diary cat-diary
```

## Nginx 反向代理配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用 HTTPS（使用 Let's Encrypt）：
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 环境变量配置

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | 3000 | 服务器端口 |
| `NODE_ENV` | development | 运行环境（设为 production） |
| `JWT_SECRET` | cat-diary-secret-key-2024 | JWT密钥（建议修改） |

## 数据备份

SQLite 数据库文件位置：`./data/catdiary.db`

```bash
# 备份
cp data/catdiary.db data/catdiary-backup-$(date +%Y%m%d).db

# 恢复
cp data/catdiary-backup-20240101.db data/catdiary.db
```

## 常见问题

### 1. 端口被占用
```bash
# 查看端口占用
lsof -i :3000

# 杀死进程
kill -9 <PID>
```

### 2. 数据库权限问题
```bash
mkdir -p data
chmod 777 data
```

### 3. 前端资源404
确保 `dist` 目录存在且包含构建文件：
```bash
ls -la dist/
```

## 更新应用

```bash
# 进入目录
cd /path/to/cat-diary

# 拉取最新代码
git pull

# 重新构建
npm run build

# 重启服务
pm2 restart cat-diary
```

---

**访问地址**: http://your-server-ip:3000
