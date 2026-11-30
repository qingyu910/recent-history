# Chrome Web Store Submission Kit

Everything needed to fill in the Chrome Web Store developer dashboard.

## Package

- Upload file: `recent-tabs-and-history-1.0.0.zip` (contents of `build/`)
- Store icon: `build/icons/history-128.png`

## Store listing

### Name (en)

Recent Tabs and History

### Short description (en, max 132 chars)

Restore, filter, clear or remove recently closed tabs, windows and history
including those from other devices.

(119 characters)

### Short description (zh_CN)

恢复、过滤、清除或删除最近关闭的标签页、窗口和历史记录，包括来自其他设备的内容。

### Detailed description (en)

Recent Tabs and History gives you instant access to what you were just
doing, right from the toolbar.

• Recently closed tabs and windows — restore one item or everything at once
• Recently visited pages — jump back to any page, or open the full history
• Other synced devices — see tabs and windows opened on your other computers
• Search and filter — find entries by title, URL or glob patterns
• Rich context menu — open, open in background, switch to the existing tab,
  copy title or link, copy all links, restore, remove or blacklist a site
• Batch actions — select multiple entries and act on them together
• Clear history by range — last hour, day, week or everything
• Themes, adjustable popup size and 7 interface languages

No account, no analytics, no ads. Everything is processed locally in your
browser. Free and open source (GPL-3.0).

### Detailed description (zh_CN)

Recent Tabs and History 让你从工具栏一键回到刚才正在做的事。

• 最近关闭的标签页和窗口 —— 单独或一次性全部恢复
• 最近访问的页面 —— 快速返回任意页面，或打开完整历史记录
• 同步设备 —— 查看其他电脑上打开的标签页和窗口
• 搜索与过滤 —— 按标题、网址或 glob 模式查找
• 右键菜单 —— 打开、后台打开、切换到已有标签页、复制标题/链接、
  复制全部链接、恢复、删除或将网站加入黑名单
• 批量操作 —— 多选条目后统一处理
• 按时间范围清除历史 —— 最近一小时、一天、一周或全部
• 主题、弹窗尺寸可调，支持 7 种界面语言

无需账号、无统计分析、无广告，所有数据仅在浏览器本地处理。
免费开源（GPL-3.0）。

### Category

Productivity

### Additional languages

English, Chinese (Simplified)

## Privacy practices tab

### Single purpose

Manage and restore recently closed tabs and windows, and browse, search and
clear the local browsing history, from a popup menu.

### Permission justifications

- **tabs** — List open and recently used tabs and switch to an existing tab
  instead of opening a duplicate.
- **history** — Show recently visited pages, search the local history and
  clear it when the user asks.
- **sessions** — List and restore recently closed tabs and windows.
- **windows** — Show recently closed windows and restore them.
- **favicon** — Display site icons next to entries.
- **storage** — Save the extension's own settings (theme, popup size,
  filters) locally.
- **bookmarks** — Read bookmark titles to label history entries. Bookmarks
  are never modified.

### Remote code

No. The extension ships all of its code and loads nothing remotely.

### Data usage

Select: **the extension does not collect user data**. Nothing is transmitted
off the device; there is no analytics or tracking.

- 勾选项：不收集/不使用任何用户数据（Data usage → "No"）
- 敏感权限说明会用到 history/tabs，理由沿用上面的英文即可

### Privacy policy URL

https://github.com/qingyu910/recent-history/blob/master/PRIVACY.md

### Homepage / support URLs

- Homepage: https://github.com/qingyu910/recent-history
- Support: https://github.com/qingyu910/recent-history/issues

## Graphic assets (in `store-assets/`)

- `icon-128.png` — store icon 128x128
- `screenshot-1.png` — popup main view (recently closed + recently visited)
- `screenshot-2.png` — search/filter in action
- `screenshot-3.png` — options page (themes/size/language)
- `source/` — raw popup/options captures and the HTML frames used to compose
  the screenshots (kept for re-composition)

## Pre-submit checklist

- [ ] `npm test` passes (48 tests)
- [ ] `npm run build` produces `build/` without `*.map`
- [ ] Zip the *contents* of `build/` so `manifest.json` sits at the archive root
- [ ] Load `build/` unpacked in Chrome and smoke-test popup + options
- [ ] Verify version `1.0.0` was never uploaded before
