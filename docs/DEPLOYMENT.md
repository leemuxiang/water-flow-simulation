# 部署指南

## 环境要求
- **Node.js**: 18 版本或更高。
- **npm**: 9 版本或更高。

## 本地开发
1. **克隆仓库**。
2. **安装依赖**：
   ```bash
   npm install
   ```
3. **启动开发服务器**：
   ```bash
   npm run dev
   ```
4. **访问应用**：在浏览器中打开 `http://localhost:3000`。

## 生产构建
1. **编译资源**：
   ```bash
   npm run build
   ```
   这将在 `dist/` 文件夹中生成优化后的生产环境文件。
2. **预览构建结果**：
   ```bash
   npm run preview
   ```

## 环境变量
如果需要，可以在 `.env` 文件中声明（目前应用已配置默认值）：
- `VITE_APP_NAME`: 顶部标题显示的名称。
- `VITE_INITIAL_SPEED`: 启动时的默认流动速度。

## 云端部署 (Vercel/Netlify/Cloud Run)
这是一个标准的 Vite 单页应用 (SPA)。只需将部署工具指向项目根目录，并确保构建命令为 `npm run build`，输出目录为 `dist` 即可。
