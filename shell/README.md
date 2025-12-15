# 镜像同步脚本（sync\_image.sh）

把一个镜像从源仓库“复制/改名”到目标仓库。优先使用 `docker buildx imagetools create` 进行 **manifest 级别复制**（通常不需要把镜像层完整拉到本地，并可保留多架构镜像）；在环境不支持时自动回退到 `docker pull && docker tag && docker push`。

## 依赖

- `docker`
- 可选：`docker buildx`（用于 `imagetools` 模式）
- 已登录源/目标仓库：`docker login <registry>`

## 快速开始

- 单镜像同步（推荐：显式指定 `dst`，避免写死默认目标仓库）：
  - `./sync_image.sh docker.io/library/alpine:latest registry.example.com/my-project/alpine:latest`
- 使用目标前缀自动生成 `dst`（需要 `-t` 或 `TARGET_PREFIX`）：
  - `./sync_image.sh -s -t registry.example.com/my-project docker.io/library/alpine:latest`
- 从 JSON 文件批量同步：
  - `./sync_image.sh -f images.json`

## 用法

`./sync_image.sh [options] <src> [dst]`

`./sync_image.sh [options] -f <images.json>`

### 选项

- `-f <file>`：从 JSON 文件读取（见下方格式约定）
- `-t <prefix>`：用于自动生成 `dst` 的目标前缀（当你未显式提供 `dst` 时必需），例如 `registry.example.com/my-project`
- `-m <mode>`：复制模式：`auto | imagetools | classic`
  - `auto`：优先 `imagetools`，不可用则回退 `classic`
  - `imagetools`：`docker buildx imagetools create --tag <dst> <src>`
  - `classic`：`pull/tag/push`
- `-n`：dry-run，只打印将执行的命令
- `-v`：trace，开启 `set -x`
- `-s`：自动生成 `dst` 时，去掉 `src` 的 registry 部分（例如把 `docker.io/library/alpine:latest` 视为 `library/alpine:latest`）
- `-h`：帮助

### 环境变量

- `TARGET_PREFIX`：等同于 `-t`，例如：
  - `TARGET_PREFIX=registry.example.com/my-project ./sync_image.sh -s python:3.11-slim`

## JSON 格式约定（-f）

JSON 支持两种根结构：

- 形式 A：根是数组（推荐）
- 形式 B：根是对象，包含 `images` 数组

每个数组元素（item）支持两种写法：

- 字符串：表示 `src`，`dst` 由 `-t/TARGET_PREFIX` 自动生成（此时你必须提供 `-t` 或设置 `TARGET_PREFIX`）
- 对象：`{"src": "...", "dst": "..."}`（`dst` 可省略；也支持 `image` 作为 `src` 的别名）

示例（根为数组）：

```json
[
  "python:3.11-slim-bookworm",
  { "src": "docker.io/library/alpine:latest", "dst": "registry.example.com/my-project/alpine:latest" },
  { "src": "nginx:1.27" }
]
```

示例（根为对象）：

```json
{
  "images": [
    "python:3.11-slim-bookworm",
    { "image": "docker.io/library/alpine:latest", "dst": "registry.example.com/my-project/alpine:latest" }
  ]
}
```

## 示例

- 你的示例命令（使用 `imagetools` 复制 manifest）：
  - `docker buildx imagetools create --tag registry.example.com/my-project/alpine:latest docker.io/library/alpine:latest`

- 用脚本执行同样的事（推荐写法：显式 src+dst）：
  - `./sync_image.sh docker.io/library/alpine:latest registry.example.com/my-project/alpine:latest`

- dry-run 预览：
  - `./sync_image.sh -n docker.io/library/alpine:latest registry.example.com/my-project/alpine:latest`

- 批量同步并指定目标前缀：
  - `./sync_image.sh -t registry.example.com/my-project -f images.json`

- 强制使用 classic 模式（拉取到本地再推送）：
  - `./sync_image.sh -m classic docker.io/library/alpine:latest registry.example.com/my-project/alpine:latest`

## 验证

- 查看目标镜像的 manifest / 多架构信息：
  - `docker buildx imagetools inspect registry.example.com/my-project/alpine:latest`

## 注意事项

- 如果 `src` 使用 digest（形如 `xxx@sha256:...`），脚本要求你显式提供 `dst`（需要是 tag），例如：
  - `./sync_image.sh alpine@sha256:... registry.example.com/my-project/alpine:latest`
- `imagetools` 方式依赖目标仓库可接受推送的 manifest/index；并且需要对目标仓库有 push 权限。
