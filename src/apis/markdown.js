import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import mdLinkAttributes from 'markdown-it-link-attributes'
import { full as emoji } from 'markdown-it-emoji'
import 'highlight.js/styles/atom-one-dark.css'

// 导入图标
import copyIcon from '../assets/imgs/复制.png'
import darkIcon from '../assets/imgs/黑暗模式.png'
import lightIcon from '../assets/imgs/明亮模式.png'
import successIcon from '../assets/imgs/成功.png'

// 创建markdown实例
const md = MarkdownIt({
  html: true,
  breaks: true,
  linkify: true, // 自动转换URL为链接
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        const highlighted = hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
        return `<div class="code-block"><div class="code-header"><span class="code-lang">${lang}</span><div class="code-actions"><button class="code-action-btn" data-action="copy" data-tooltip="复制"><img src="${copyIcon}" alt="copy" data-copy-icon="${copyIcon}" data-success-icon="${successIcon}" /></button><button class="code-action-btn" data-action="theme" data-tooltip="切换主题"><img src="${darkIcon}" alt="theme" data-light-icon="${lightIcon}" data-dark-icon="${darkIcon}" /></button></div></div><pre class="hljs"><code>${highlighted}</code></pre></div>`
      } catch (error) {
        console.log('markdown渲染出现错误:', error)
      }
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`
  },
})

// 配置链接在新标签页打开
md.use(mdLinkAttributes, {
  attes: {
    target: '_blank',
    rel: 'noopener',
  },
})

// 启用emoji
md.use(emoji)

// 导出渲染函数
export const renderMarkdown = (content) => {
  if (!content) return ''
  return md.render(content)
}

// 导出markdown-it实例
export { md }
