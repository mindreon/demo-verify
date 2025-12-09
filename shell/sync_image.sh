#!/bin/bash

# 显示执行过程
set -ex

TARGET_REGISTRY="harbor.mindreon.com/ops"

usage() {
  echo "Usage:"
  echo "  $0 <image>           # Sync single image"
  echo "  $0 -f <file>         # Sync images from file"
  exit 1
}

# 去掉首尾空格
trim() {
  echo "$1" | sed 's/^[ \t]*//;s/[ \t]*$//'
}

# 判断是否合法镜像名
is_valid_image() {
  local IMG="$1"

  # 必须包含 ":" 或 "/"
  if [[ "$IMG" != *":"* && "$IMG" != */* ]]; then
    return 1
  fi

  # 合法字符检查（注意 "-" 放在最后）
  if [[ "$IMG" =~ ^[a-zA-Z0-9._\/:-]+$ ]]; then
    return 0
  fi

  return 1
}

sync_image() {
  local IMAGE="$1"
  echo "----------------------------------------"
  echo ">>> Processing: $IMAGE"

  docker pull "$IMAGE"
  docker tag "$IMAGE" "$TARGET_REGISTRY/$IMAGE"
  docker push "$TARGET_REGISTRY/$IMAGE"

  echo ">>> Done: $TARGET_REGISTRY/$IMAGE"
  echo
}

# 参数为空
if [ $# -eq 0 ]; then
  usage
fi

# 文件模式
if [ "$1" = "-f" ]; then
  [ -z "$2" ] && usage

  FILE="$2"
  if [ ! -f "$FILE" ]; then
    echo "Error: File not found: $FILE"
    exit 1
  fi

  # 自动补最后一行缺失换行符 (你遇到的核心问题)
  if [ -n "$(tail -c1 "$FILE")" ]; then
    echo "" >> "$FILE"
  fi

  while IFS= read -r LINE || [ -n "$LINE" ]; do
    LINE=$(trim "$LINE")

    # 去掉行尾注释
    LINE=$(echo "$LINE" | sed 's/#.*$//')
    LINE=$(trim "$LINE")

    # 空行跳过
    [[ -z "$LINE" ]] && continue

    # 只处理合法镜像名
    if ! is_valid_image "$LINE"; then
      echo "Skipping invalid or non-image line: [$LINE]"
      continue
    fi

    sync_image "$LINE"
  done < "$FILE"

  exit 0
fi

# 单镜像模式
sync_image "$1"
