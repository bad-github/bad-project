import {cpSync, mkdirSync, readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import type {Plugin} from 'vite';

/**
 * 项目的 Vite 静态资源适配，不是 PDF.js 官方插件。
 * 官方 API 通过目录 URL 加载资源；开发时由 public 提供，构建时由 Vite 复制。
 * 使用包解析定位安装目录，避免依赖 node_modules 的目录层级。
 */
export default function pdfjsAssets(): Plugin {
  return {
    name: 'pdfjs-static-assets',
    configResolved(config) {
      if (!config.publicDir) throw new Error('PDF.js 本地资源需要启用 Vite publicDir。');
      const require = createRequire(import.meta.url);
      const manifest = require.resolve('pdfjs-dist/package.json');
      const packageRoot = path.dirname(manifest);
      const {version} = JSON.parse(readFileSync(manifest, 'utf8')) as {version: string};
      // 版本化 URL 避免升级后浏览器继续使用旧字体或解码器缓存。
      const destination = path.join(config.publicDir, 'pdfjs', version);
      mkdirSync(destination, {recursive: true});
      for (const directory of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) {
        cpSync(path.join(packageRoot, directory), path.join(destination, directory), {recursive: true});
      }
      cpSync(path.join(packageRoot, 'LICENSE'), path.join(destination, 'LICENSE'));
    },
  };
}
