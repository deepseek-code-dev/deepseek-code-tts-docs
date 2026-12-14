import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'docs/.vitepress/dist'
const pages = globSync('**/*.md', { cwd: 'docs', exclude: ['.vitepress/**'] })
const problems = []
const documents = new Map()
const targets = new Set()
let sections = 0

for (const page of pages) {
  const file = page.replaceAll('\\', '/').replace(/\.md$/, '.html')
  const html = readFileSync(join(dist, file), 'utf8')
  documents.set(file, html)
  if ((html.match(/<h1\b/g) || []).length !== 1) problems.push(`${file}: 需要一个 H1`)
  if (!file.startsWith('zh/')) continue
  for (let level = 0; level < 4; level++) {
    if (!html.includes(`VPSidebarItem level-${level}`)) problems.push(`${file}: 缺少第 ${level + 1} 层目录`)
  }
  if (/VPSidebarItem [^"]*\bcollapsed\b/.test(html)) problems.push(`${file}: 目录默认折叠`)
  const nav = decodeURIComponent(html.match(/<aside\b[^>]*class="VPSidebar[\s\S]*?<\/aside>/)?.[0] ?? '')
  if (/\/\d{2}\.html$/.test(file)) {
    for (const [, id] of html.matchAll(/<h[23]\b[^>]*\bid="([^"]+)"/g)) {
      sections++
      if (!nav.includes(`/${file}#${id}"`)) problems.push(`${file}#${id}: 侧边栏缺少节链接`)
    }
  }
}

for (const [file, html] of documents) {
  for (const [, ref] of html.matchAll(/<(?:a|audio|img)\b[^>]*?\b(?:href|src)="([^"]+)"/g)) {
    const url = new URL(ref, `https://docs.local/${file}`)
    if (url.origin !== 'https://docs.local') continue
    const path = decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)$/, '$1index.html')
    const id = decodeURIComponent(url.hash.slice(1))
    targets.add(`${path}#${id}`)
    if (!existsSync(join(dist, path)) || (id && !documents.get(path)?.includes(`id="${id}"`))) {
      problems.push(`${file} → ${ref}`)
    }
  }
}

if (!sections) problems.push('没有检查到节标题')
for (const error of problems) console.error(error)
console.log(`pages=${pages.length} sections=${sections} targets=${targets.size} problems=${problems.length}`)
if (problems.length) process.exitCode = 1
