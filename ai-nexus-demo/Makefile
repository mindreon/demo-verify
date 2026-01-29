# 镜像配置
IMAGE_NAME ?= ai-nexus-demo
IMAGE_TAG ?= latest
REGISTRY ?= 
PORT ?= 5273
SUBPATH ?= 

# 完整镜像名
ifdef REGISTRY
	FULL_IMAGE = $(REGISTRY)/$(IMAGE_NAME):$(IMAGE_TAG)
else
	FULL_IMAGE = $(IMAGE_NAME):$(IMAGE_TAG)
endif

.PHONY: build push run stop clean help

## 构建镜像
build:
	docker build --build-arg SUBPATH=$(SUBPATH) -t $(FULL_IMAGE) .

## 推送镜像到仓库
push: build
	docker push $(FULL_IMAGE)

## 本地运行容器
run:
	docker run -d --name $(IMAGE_NAME) -p $(PORT):5273 $(FULL_IMAGE)

## 停止并删除容器
stop:
	docker stop $(IMAGE_NAME) || true
	docker rm $(IMAGE_NAME) || true

## 清理镜像
clean: stop
	docker rmi $(FULL_IMAGE) || true

## 重新构建并运行
dev: stop build run
	@echo "容器已启动，访问 http://localhost:$(PORT)$(SUBPATH)/"

## 显示帮助信息
help:
	@echo "使用方法:"
	@echo "  make build              - 构建镜像"
	@echo "  make push               - 构建并推送镜像"
	@echo "  make run                - 运行容器 (端口 $(PORT))"
	@echo "  make stop               - 停止并删除容器"
	@echo "  make clean              - 清理镜像和容器"
	@echo "  make dev                - 重新构建并运行"
	@echo ""
	@echo "变量:"
	@echo "  IMAGE_NAME=$(IMAGE_NAME)"
	@echo "  IMAGE_TAG=$(IMAGE_TAG)"
	@echo "  REGISTRY=$(REGISTRY)"
	@echo "  PORT=$(PORT)"
	@echo "  SUBPATH=$(SUBPATH)  (例如: /app)"
	@echo ""
	@echo "示例:"
	@echo "  make build IMAGE_TAG=v1.0.0"
	@echo "  make push REGISTRY=docker.io/myuser"
	@echo "  make dev PORT=3000"
	@echo "  make dev SUBPATH=/app"

