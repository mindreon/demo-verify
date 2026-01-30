# 构建阶段
FROM node:22-alpine AS builder

WORKDIR /app

# 构建参数
ARG SUBPATH=""

# 复制依赖文件
COPY package.json pnpm-lock.yaml ./

# 安装 pnpm 并安装依赖（允许锁文件更新以避免构建期依赖不一致）
RUN npm install -g pnpm && pnpm install --no-frozen-lockfile

# 复制源码
COPY . .

# 构建（传入 base 路径）
RUN VITE_BASE_PATH="${SUBPATH}" pnpm build

# 运行阶段
FROM nginx:alpine

# 构建参数
ARG SUBPATH=""

# 复制 nginx 配置模板
COPY nginx.conf /etc/nginx/templates/default.conf.template

# 设置环境变量供 nginx 模板使用
ENV SUBPATH=${SUBPATH}

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 5273

CMD ["nginx", "-g", "daemon off;"]
