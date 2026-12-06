# personal-site

田奥林的个人网站：一个**门户页**（日常入口 + 四条主线进度）加一个**关于页**（给别人看的自我介绍）。

纯 HTML + CSS + 一点原生 JS，无构建工具、无依赖，双击 `index.html` 就能看。

## 文件结构

```
personal-site/
├── index.html            首页 = 给别人看的作品集（简介 / 项目 / 进度 / 联系）
├── portal.html           门户 = 自己用的（入口 / 四条主线 / 今日），不在公开导航里
├── assets/style.css      全部样式（两个页面共用）
└── README.md
```

> 访客打开 `talk1ng666.github.io` 看到的就是 `index.html`。门户页只有你自己知道地址：`talk1ng666.github.io/portal.html`。

## 平时怎么维护

**门户页 `index.html`** —— 每周改一次就够：

- 四条主线：`#tracks` 里每个 `article.track` 的
  - `.track-now` 改「下一步」
  - `.dots` 里的 `<i>` 加 `class="on"` 表示已完成，去掉表示未完成
- 今日：`#today` 里三行的文字，改成当天的
- 快捷入口：想加链接就复制一个 `<a class="portal-card">` 整块
- 本机路径：`<code>` 里的路径直接改，页面上点一下会全选，方便复制

**关于页 `about.html`** —— 有新项目时才动：

- 加项目卡：复制 `<article class="card">...</article>` 整块
- 加进度：复制 `#notes` 里的一行 `<li>`

**改配色**：`assets/style.css` 顶部 `:root` 里改 `--accent` / `--bg` 一个值全站生效。

## 发布到 GitHub Pages

1. 在 GitHub 网页新建**公开**仓库，名字必须是 `Talk1ng666.github.io`。
2. GitHub Desktop → `File` → `Add local repository` → 选这个文件夹 → **Publish repository**。
3. 仓库 `Settings` → `Pages` → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)` → Save。
4. 等 1–2 分钟，访问 <https://talk1ng666.github.io>。

之后每次改完：Desktop 里写一句 summary → `Commit to main` → `Push origin`。

## 绑自定义域名（可选）

1. 学生包领一个域名（Namecheap 免费 `.me` 一年）。
2. 仓库根目录建 `CNAME` 文件，内容只有一行域名（不带 `https://`）。
3. DNS 加记录：`A @` → `185.199.108.153`（再加 `.109/.110/.111` 三条），`CNAME www` → `talk1ng666.github.io`。
4. `Settings` → `Pages` → 填 Custom domain → 勾 `Enforce HTTPS`。

## 注意

- 这是**公开**网页，别放手机号、学号、宿舍、身份证。
- 门户页里的本机路径是纯文本（不是链接），只有你自己看得懂用途，别人看到也无所谓——别改成 `<a href>`。
