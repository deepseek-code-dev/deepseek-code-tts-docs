import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vitepress'

const root = join(import.meta.dirname, '../zh')
const source = 'https://github.com/deepseek-code-dev/deepseek-code/tree/main/crates/tts'

// Match VitePress 1.6 heading IDs, including full-width punctuation and leading digits.
const slug = (text: string) => text.normalize('NFKD')
  .replace(/[\u0300-\u036f\u0000-\u001f]/g, '')
  .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
  .replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '').replace(/^(\d)/, '_$1').toLowerCase()

function page(dir: string, file: string) {
  const link = `/zh/${dir}/${file.replace(/\.md$/, '')}`
  const body = readFileSync(join(root, dir, file), 'utf8')
    .replace(/^\uFEFF/, '').replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, '')
  const title = body.match(/^# (.+)$/m)?.[1].trim()
  if (!title) throw new Error(`缺少 H1：${dir}/${file}`)
  const items = [...body.matchAll(/^#{2,3} (.+)$/gm)].map(match => {
    const text = match[1].trim().replaceAll('`', '')
    return { text, link: `${link}#${slug(text)}`, collapsed: false }
  })
  return { text: title, link, collapsed: false, items }
}

function guide() {
  const chapters = readdirSync(root).filter(dir => /^\d{2}_/.test(dir)).sort().map(dir => ({
    ...page(dir, 'readme.md'),
    items: readdirSync(join(root, dir)).filter(file => /^\d{2}\.md$/.test(file)).sort()
      .map(file => page(dir, file)),
  }))
  return [
    { text: '快速入门', collapsed: false, items: chapters.slice(0, 1) },
    { text: '应用接入', collapsed: false, items: chapters.slice(1, 3) },
    { text: '部署与维护', collapsed: false, items: chapters.slice(3) },
  ]
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'DeepSeek Code TTS',
  description: '用 dc-server 的 HTTP API 或 Rust crate 在本机合成中英文语音。包含可试听的样音、接入示例、模型缓存和性能实测。',
  head: [['link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }]],
  markdown: { lineNumbers: true },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '文档导航', link: '/zh/' },
      { text: '快速开始', link: '/zh/01_start/01', activeMatch: '/zh/01_start/' },
      { text: 'HTTP API', link: '/zh/02_http/01', activeMatch: '/zh/02_http/' },
      { text: 'Rust 接入', link: '/zh/03_rust/01', activeMatch: '/zh/03_rust/' },
      { text: '性能与排错', link: '/zh/04_operations/01', activeMatch: '/zh/04_operations/' },
    ],
    sidebar: { '/zh/': guide() },
    socialLinks: [{ icon: 'github', link: source }],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    sidebarMenuLabel: '打开目录', returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观', lightModeSwitchTitle: '切换为浅色主题', darkModeSwitchTitle: '切换为深色主题',
    footer: { message: `<a href="${source}">Rust 源码</a> · <a href="https://deepseek-code.io.nexus/">DeepSeek Code 文档</a> · <a href="https://github.com/yexiyue/talechime">TaleChime</a>` },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情', resetButtonTitle: '清空搜索', noResultsText: '没有匹配的结果',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
        miniSearch: {
          options: {
            tokenize: (text: string) => [...new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text)]
              .filter(word => word.isWordLike).map(word => word.segment),
          },
          searchOptions: { prefix: true, combineWith: 'AND' },
        },
      },
    },
  },
})
