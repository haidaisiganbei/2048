# 2048 Web MVP

一个无依赖、纯前端的 2048 单页实现。

## 部署

### Vercel

本项目是纯静态站点，已提供根目录 `vercel.json` 配置，可直接从 GitHub 导入到 Vercel。

1. 打开 [Vercel](https://vercel.com/new) 并导入仓库。
2. 保持默认 Root Directory 为仓库根目录。
3. 如果 Vercel 询问项目类型，选择 `Other`。
4. 直接点击 Deploy。

部署完成后，后续推送到 `main` 分支会自动触发重新部署。

## 运行

1. 安装环境：需要 Node.js 20+ 与 Python 3。
2. 启动静态服务：`npm run serve`
3. 打开浏览器访问 [http://127.0.0.1:4173](http://127.0.0.1:4173)

说明：页面使用 ES modules，建议通过本地静态服务访问。

## 测试

运行自动化测试：

```bash
npm test
```

## 已实现

- 4x4 经典 2048 规则
- 键盘方向键与移动端滑动
- Score / Best（`localStorage` 持久化）
- 达成 2048 的胜利弹层与继续游戏
- 失败提示与 Restart
- 仅有效移动生成新块
- `prefers-reduced-motion` 适配
- 核心规则模块自动化测试
