# next-app 部署到 Vercel

支持两种方式，均可发布到同一个 Vercel Project：

| 方式 | 代码来源 | 构建位置 | 发布入口 |
| --- | --- | --- | --- |
| GitHub 自动部署 | 推送到 GitHub 的提交 | Vercel | 向 `main` 推送提交 |
| 本地预构建部署 | 本地工作区文件，包括尚未提交的修改 | 本机 | 仓库根目录运行 `pnpm deploy:next:vercel` |

两种方式都会创建新的部署记录。生产部署生效后，正式域名指向新的部署；本地发布不会自动提交或推送 GitHub，之后 GitHub 的生产部署也会更新同一个正式站点。

页面及服务端能力由 Vercel 的 Next.js 预设处理。当前项目为团队 `gouych` 下的 `next-app`，正式地址为 <https://next-app-kappa-rosy.vercel.app>。

## 公共配置

仓库是 pnpm workspace，应用目录为 `apps/frontend/next-app`，依赖安装仍使用仓库根目录的 `pnpm-workspace.yaml` 和 `pnpm-lock.yaml`，无需拆分仓库或复制锁文件。

根 `package.json` 已声明：

```json
"packageManager": "pnpm@12.14.0"
```

保留现有 `engines` 和 `devEngines`；本机 Node.js、npm、pnpm 需要满足其中的版本要求。`packageManager` 用于让 Vercel 的 Corepack 选择准确的 pnpm 版本。

在 Vercel 项目的 **Settings → Environment Variables** 配置：

| Key | Value | 环境 |
| --- | --- | --- |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` | Production、Preview |
| `SITE_URL` | `https://next-app-kappa-rosy.vercel.app` | Production、Preview |

以上两个变量均选择 **Config** 类型，确保 CLI 能拉取真实值；它们不是密钥。

`SITE_URL` 是完整站点源地址，不包含路径或查询参数，用于 sitemap、robots 和 canonical；代码缺少此变量会报错。更换正式域名时同步修改，再重新构建部署。Preview 当前也使用正式站点的 SEO 地址。

本地开发将 `SITE_URL` 写入应用目录下的 `.env.local`；该文件不会随 GitHub 提交上传。示例文件 `.env.example` 中的旧域名需要按实际使用的域名替换。不要把本地 `VERCEL_OIDC_TOKEN` 复制到 Vercel，平台会按需管理它。

## 方式一：关联 GitHub 部署

### 1. 首次导入仓库

1. 在 Vercel 新建项目，选择 GitHub 仓库 `bad-github/bad-project`。
2. 多应用列表中，点击 **next-app → Import single project**，只导入这个应用。
3. Project Name 填 `next-app`，Root Directory 选 `apps/frontend/next-app`，框架选 **Next.js**。
4. 确认构建配置与下方表格一致，填写公共配置中的环境变量，然后点击 **Deploy**。
5. 在 **Settings → Build and Deployment** 检查 Node.js Version（当前使用 `24.x`，实际小版本须满足根 `engines.node`），并开启 **Include source files outside of the Root Directory in the Build Step**，以便读取工作区依赖。
6. 在 **Settings → Git** 确认关联仓库，生产分支设为 `main`（若界面分开配置，在 Production 环境设置中确认分支）。

同一个 GitHub 仓库可以导入为多个 Vercel Project；其他应用单独创建项目并选择各自的 Root Directory。

### 2. 后续自动发布

将修改提交并推送到 `main`，Vercel 会按 Git 集成配置触发生产部署；其他分支或 PR 通常生成 Preview 部署。进入 **Deployments** 查看状态和 Build Logs，并确认 Source 的提交 SHA 与本次推送一致。

如果首次未产生部署，或需要主动部署最新分支：

1. 打开 **Deployments → 右上角 ⋯ → Create Deployment**。
2. 在 **Branch, Commit, or URL** 输入 `main`。
3. 确认解析出的提交 SHA 是最新提交，点击 **Deploy to Production**。

旧部署详情页的 **Redeploy** 会重新构建那次部署的旧提交，不会自动改为 `main` 最新提交；更新源码后不要用它代替部署最新分支。

## 配置与执行目录

关联信息保存在应用目录；`pull`、`build`、`deploy` 必须从仓库根目录执行，使用应用目录中的 `vercel.json`，由远程 Root Directory 定位 `apps/frontend/next-app`：

| 配置项 | 值 |
| --- | --- |
| 框架预设 | Next.js（`framework: "nextjs"`） |
| 安装命令 | `pnpm install --frozen-lockfile` |
| 构建命令 | `pnpm run build`（执行 `next build`） |
| 输出目录 | `.next` |

`next.config.ts` 保留 `output: 'standalone'`。Vercel 仍使用 `.next` 构建结果进行平台适配，输出目录不填写 `.next/standalone`，也不额外添加 SPA 回退规则。

`--local-config` 只指定配置文件，不改变工作目录。脚本传入 `apps/frontend/next-app/vercel.json` 的绝对路径；不能因为配置位于应用内，就从应用目录执行整个部署流程。否则远程 Root Directory 会再次拼接，形成重复路径。[参数说明](https://vercel.com/docs/cli/global-options#local-config)

`vercel build --standalone` 将函数依赖放入各自的输出目录，使预构建产物包含所需依赖；它与 `next.config.ts` 的 `output: 'standalone'` 属于不同层面的配置。`deploy --archive=tgz` 将文件打包后上传，减少大量文件逐个上传的开销。[上传参数说明](https://vercel.com/docs/cli/deploy#archive)

## 方式二：本地构建并发布

### 1. 登录并关联已有远程项目

使用满足仓库根 `package.json` 要求的 Node.js 和 pnpm。先在仓库根目录安装工作区依赖，使用根目录的 `pnpm-lock.yaml`，无需复制锁文件。

```bash
# 从仓库根目录开始。
pnpm install --frozen-lockfile
cd apps/frontend/next-app

# 登录账号；已登录可跳过，此命令不需要项目配置。
pnpm dlx vercel@latest login

# 关联已有项目，不创建第二个同名项目。
pnpm dlx vercel@latest link --project next-app --scope gouych

# 检查关联结果。
cat .vercel/project.json
```

关联成功后，`apps/frontend/next-app/.vercel/project.json` 应包含当前远程项目：

```json
{
  "projectId": "prj_tI2IrpBn03MGw6VmHbuPEhnMFYws",
  "orgId": "team_1Fya1aQBpBUQMyvmrqWHECrO",
  "projectName": "next-app"
}
```

以 Vercel **Settings → General → Project ID** 为准核对，不能只看项目名称。重建或迁移项目后要重新关联；旧 `.vercel/project.json` 可能仍指向旧项目。这个文件由 CLI 管理，不手动修改，也不提交 Git。

### 2. 一键拉取、构建并发布

完成应用目录内的关联后，回到仓库根目录执行：

```bash
# 上一步当前位于 apps/frontend/next-app。
cd ../../..
pnpm deploy:next:vercel
```

此命令调用 `scripts/deploy-next-vercel.sh`：

1. 定位仓库根目录，与调用命令时的工作目录无关。
2. 从 `apps/frontend/next-app/.vercel/project.json` 读取 Project ID 和 Org ID，并通过环境变量明确选择 next-app，避免误用仓库根目录曾关联的其他项目。
3. 从仓库根目录运行 `vercel pull`，拉取生产配置。
4. 运行 `vercel build --prod --standalone`，构建预构建产物。
5. 运行 `vercel deploy --prebuilt --prod --archive=tgz`，上传并发布生产环境。任一步失败都会停止。

三个 CLI 步骤都显式使用应用 `vercel.json` 的绝对路径，工作目录保持为仓库根目录。CLI 缓存及默认预构建产物放在仓库根 `.vercel/`，不要进入应用目录或产物目录执行上传，也不要混用以前在应用目录生成的 `.vercel/output`。

`.next/` 是 Next.js 构建目录；实际上传的是 Vercel Build Output API 格式的 `.vercel/output/`，其中包含适配后的静态资源和服务端产物。

后续发布仍在仓库根目录执行同一个命令：

```bash
pnpm deploy:next:vercel
```

修改代码、配置或环境变量后，重新 build 再 deploy；直接上传旧的预构建产物不会包含修改。

发布后访问域名根路径，检查语言跳转、页面导航、深层页面刷新、图片和静态资源加载，以及实际使用的服务端接口。`.vercel/` 和 `.next/` 已忽略，不提交到 Git。

## 常见问题

### CLI 提示 `fetch failed`

如果读取账号时出现 `Not able to load user ... fetch failed`，先检查终端到 Vercel API 的网络连接；浏览器能访问不代表终端已经使用代理。

当前本机已验证可用的 HTTP 代理端口为 `7897`。使用代理时，在同一个终端执行以下命令；其他机器需替换为代理软件实际的 HTTP 或 mixed 端口：

```bash
export HTTP_PROXY=http://127.0.0.1:7897
export HTTPS_PROXY=http://127.0.0.1:7897
export http_proxy="$HTTP_PROXY"
export https_proxy="$HTTPS_PROXY"

curl -I --connect-timeout 10 --max-time 15 https://api.vercel.com
```

收到 HTTP 响应后，再执行关联或部署命令。以上设置仅作用于当前终端会话，新开终端时需要重新设置。

### 构建成功，但上传提示重复的应用路径

如果出现 `apps/frontend/next-app/apps/frontend/next-app does not exist`，是从应用子目录运行 CLI，同时远程 Root Directory 又指定了同一路径。保留远程 Root Directory（GitHub 部署需要它），使用更新后的根目录部署脚本即可；不要删除远程配置来迁就错误的本地工作目录。

### 本地构建的 SITE_URL 变成 `[SENSITIVE]`

`SITE_URL` 和 `ENABLE_EXPERIMENTAL_COREPACK` 是公开配置，在 Vercel 中应设为 **Config**，不要设为 Secret。Secret 无法被 CLI 读取真实值，拉取时可能写入 `[SENSITIVE]`，从而导致 URL 校验失败。已有 Secret 若不能直接改类型，需要在控制台删除后按原 Key、正确值和环境重建为 Config，再运行部署脚本重新拉取。真实密钥仍应保留 Secret 类型，并按 Vercel 提示配置本地专用值。

### Vercel 仍使用 pnpm 10

检查部署日志中的提交 SHA，确保它包含根 `package.json` 的 `packageManager` 修改，并确认当前环境的 `ENABLE_EXPERIMENTAL_COREPACK=1`。日志应出现检测到 `pnpm@12.14.0`，安装完成信息应显示实际使用 pnpm v12.14.0；仅看到前面的默认版本探测提示不能判断最终使用的版本。

### 控制台修改安装命令没有生效

应用 `vercel.json` 的 `installCommand` 优先于控制台 Install Command，`buildCommand` 同理。当前安装命令只负责按锁文件安装，pnpm 版本由 Corepack 和根 `packageManager` 选择。若希望以后仅在控制台管理安装命令，需要先移除文件中的对应字段。

官方流程：[Monorepo 部署](https://vercel.com/docs/monorepos)、[包管理器](https://vercel.com/docs/package-managers)、[项目关联](https://vercel.com/docs/cli/link)、[Next.js 构建设置](https://vercel.com/docs/builds/configure-a-build)、[本地构建](https://vercel.com/docs/cli/build)、[预构建部署](https://vercel.com/docs/cli/deploy#prebuilt)。
