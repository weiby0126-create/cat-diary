#!/bin/bash

# 猫咪日记 - 部署脚本

echo "🐱 开始部署猫咪日记应用..."

# 创建数据目录
mkdir -p data

# 安装依赖
echo "📦 安装依赖..."
npm install

# 构建前端
echo "🏗️ 构建前端..."
npm run build

# 启动生产服务器
echo "🚀 启动服务器..."
export NODE_ENV=production
export PORT=3000
npm run start

echo "✨ 部署完成！访问 http://localhost:3000"
