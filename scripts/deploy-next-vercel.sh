#!/usr/bin/env bash
set -euo pipefail

# Vercel 会在工作目录后拼接远程 rootDirectory，Monorepo 必须从仓库根运行。
cd "$(dirname "${BASH_SOURCE[0]}")/.."
repo_root="$PWD"
config_path="$repo_root/apps/frontend/next-app/vercel.json"
link_path="$repo_root/apps/frontend/next-app/.vercel/project.json"

if [[ ! -f "$link_path" ]]; then
  echo '缺少 next-app 的项目关联，请先在 apps/frontend/next-app 执行 vercel link。' >&2
  exit 1
fi

# 明确选择 next-app，避免仓库根目录曾关联其他应用时部署到错误项目。
VERCEL_PROJECT_ID="$(node -e 'const p = require(process.argv[1]); if (!p.projectId) process.exit(1); process.stdout.write(p.projectId)' "$link_path")"
VERCEL_ORG_ID="$(node -e 'const p = require(process.argv[1]); if (!p.orgId) process.exit(1); process.stdout.write(p.orgId)' "$link_path")"
export VERCEL_PROJECT_ID VERCEL_ORG_ID

pnpm dlx vercel@latest pull --yes --environment=production --local-config "$config_path"
pnpm dlx vercel@latest build --prod --standalone --local-config "$config_path"
pnpm dlx vercel@latest deploy --prebuilt --prod --archive=tgz --local-config "$config_path"
