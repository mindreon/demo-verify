#!/usr/bin/env bash

set -Eeuo pipefail

TARGET_PREFIX="${TARGET_PREFIX:-}"
FILE=""
DRY_RUN=0
TRACE=0
STRIP_REGISTRY=0

usage() {
  cat <<'EOF'
Usage:
  sync_image.sh [options] <src> [dst]
  sync_image.sh [options] -f <images.json>

Options:
  -f <file>   Read images from JSON file
  -t <prefix> Destination prefix used to auto-generate dst (required if dst omitted)
  -n          Dry-run (print commands only)
  -v          Trace commands (set -x)
  -s          Strip source registry when auto-generating dst
  -h          Help

JSON format:
  - Root can be an array, or an object with "images"
  - Each item can be a string (src) or object {"src": "...", "dst": "..."}
EOF
}

log() { printf '%s\n' "$*" >&2; }
die() { log "Error: $*"; exit 1; }

trim() { echo "$1" | sed 's/^[ \t]*//;s/[ \t]*$//'; }

print_cmd() {
  local quoted
  printf -v quoted '%q ' "$@"
  quoted="${quoted% }"
  log "+ ${quoted}"
}

run() {
  print_cmd "$@"
  if ((DRY_RUN)); then return 0; fi
  "$@"
}

strip_registry_from_ref() {
  local ref="$1"
  local first="${ref%%/*}"
  if [[ "$ref" == */* ]] && { [[ "$first" == *.* ]] || [[ "$first" == *:* ]] || [[ "$first" == "localhost" ]]; }; then
    echo "${ref#*/}"
    return 0
  fi
  echo "$ref"
}

default_dst_for_src() {
  local src="$1"
  [[ -n "${TARGET_PREFIX}" ]] || die "dst not provided; please specify dst or set -t/TARGET_PREFIX"
  if [[ "$src" == *"@"* ]]; then
    die "src uses digest; please provide explicit dst tag: [$src]"
  fi

  local name="$src"
  if ((STRIP_REGISTRY)); then
    name="$(strip_registry_from_ref "$name")"
  fi

  echo "${TARGET_PREFIX}/${name}"
}

sync_one() {
  local src="$1"
  local dst="$2"

  log "----------------------------------------"
  log ">>> ${src}  ->  ${dst}"

  # Use skopeo to copy all architectures
  run skopeo copy --all \
      --src-tls-verify=false \
      --dest-tls-verify=false \
      "docker://${src}" \
      "docker://${dst}"

  log ">>> Done: ${dst}"
  log
}

read_jobs_from_json() {
  local json_file="$1"

  command -v python3 >/dev/null 2>&1 || die "python3 is required to parse JSON input"

  python3 - "$json_file" <<'PY'
import json
import sys

path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    data = json.load(f)

if isinstance(data, dict) and "images" in data:
    images = data["images"]
elif isinstance(data, list):
    images = data
elif isinstance(data, dict) and ("src" in data or "image" in data):
    images = [data]
else:
    raise SystemExit("invalid JSON: expected array, or object with key 'images'")

if not isinstance(images, list):
    raise SystemExit("invalid JSON: 'images' must be an array")

for item in images:
    if isinstance(item, str):
        src = item.strip()
        dst = ""
    elif isinstance(item, dict):
        src = (item.get("src") or item.get("image") or "").strip()
        dst = (item.get("dst") or "").strip()
    else:
        raise SystemExit("invalid item: expected string or object")

    if not src:
        raise SystemExit("invalid item: missing 'src' (or string form)")

    sys.stdout.write(src + "\t" + dst + "\n")
PY
}

while getopts ":f:t:nvsh" opt; do
  case "$opt" in
    f) FILE="$OPTARG" ;;
    t) TARGET_PREFIX="$OPTARG" ;;
    n) DRY_RUN=1 ;;
    v) TRACE=1 ;;
    s) STRIP_REGISTRY=1 ;;
    h) usage; exit 0 ;;
    :) die "option -$OPTARG requires an argument" ;;
    \?) die "unknown option: -$OPTARG (use -h for help)" ;;
  esac
done
shift $((OPTIND - 1))

if ((TRACE)); then
  set -x
fi

command -v skopeo >/dev/null 2>&1 || die "skopeo not found in PATH"

if [[ -n "$FILE" ]]; then
  [[ -f "$FILE" ]] || die "file not found: $FILE"
  while IFS=$'\t' read -r src dst || [[ -n "${src:-}" ]]; do
    [[ -z "${src:-}" ]] && continue
    if [[ -z "${dst:-}" ]]; then
      dst="$(default_dst_for_src "$src")"
    fi
    sync_one "$src" "$dst"
  done < <(read_jobs_from_json "$FILE")
  exit 0
fi

[[ $# -ge 1 ]] || { usage; exit 1; }

src="$1"
dst="${2:-}"
if [[ -z "$dst" ]]; then
  dst="$(default_dst_for_src "$src")"
fi
sync_one "$src" "$dst"
