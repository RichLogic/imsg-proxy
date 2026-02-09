import React, { useEffect, useRef } from 'react'
import { marked } from 'marked'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'
import './MessageBubble.css'

// 配置 marked 支持代码高亮
marked.setOptions({
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value
      } catch (err) {
        // 静默处理错误
      }
    }
    return hljs.highlightAuto(code).value
  },
  breaks: true,
  gfm: true, // GitHub Flavored Markdown
})

function MessageBubble({ message, isOwn, contactName }) {
  const contentRef = useRef(null)

  useEffect(() => {
    if (contentRef.current) {
      if (message.text) {
        // 渲染 Markdown
        try {
          const html = marked.parse(message.text)
          contentRef.current.innerHTML = html
        } catch (error) {
          contentRef.current.textContent = message.text
        }
      } else {
        contentRef.current.textContent = '(空消息)'
      }
    }
  }, [message.text])

  const formatTime = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        return ''
      }
      const now = new Date()
      const diff = now - date
      
      // 今天
      if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      // 昨天
      if (diff < 48 * 60 * 60 * 1000) {
        return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
      }
      // 更早
      return date.toLocaleString('zh-CN', { 
        month: '2-digit', 
        day: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    } catch (error) {
      return ''
    }
  }

  return (
    <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
      <div className="message-content">
        <div 
          ref={contentRef}
          className="message-text"
        />
        <div className="message-time">
          {formatTime(message.date)}
        </div>
      </div>
    </div>
  )
}

export default MessageBubble
