#!/usr/bin/env bash
# 在 posts/ 生成 yymmdd-NN-new.md 草稿（hidden + draft tag）。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
POSTS="$ROOT/posts"
YYMMDD="$(date +%y%m%d)"
DATE_ISO="$(date +%Y-%m-%d)"

max=0
shopt -s nullglob
for f in "$POSTS/${YYMMDD}-"*-new.md; do
  base="$(basename "$f" .md)"
  num="${base#${YYMMDD}-}"
  num="${num%-new}"
  if [[ "$num" =~ ^[0-9]+$ ]] && ((10#$num > max)); then
    max=$((10#$num))
  fi
done

next=$((max + 1))
seq="$(printf '%02d' "$next")"
out="$POSTS/${YYMMDD}-${seq}-new.md"

if [[ -e "$out" ]]; then
  echo "already exists: $out" >&2
  exit 1
fi

cat >"$out" <<EOF
---
title: ""
date: "${DATE_ISO}"
description: ""
tags:
  - "draft"
hidden: true
---

EOF

echo "$out"
