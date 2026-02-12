import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'

function MessageBubble({ message, isOwn, contactName }) {
  const formatTime = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return ''
      const now = new Date()
      const diff = now - date
      if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
      if (diff < 48 * 60 * 60 * 1000) {
        return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
      }
      return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  const content = message.text || '(空消息)'

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isOwn ? 'flex-end' : 'flex-start',
        mb: 1.5,
        animation: 'fadeIn 0.3s ease-in',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(10px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Box
        sx={{
          maxWidth: '70%',
          px: 1.5,
          py: 1,
          borderRadius: 2,
          bgcolor: isOwn ? 'primary.main' : 'grey.200',
          color: isOwn ? '#fff' : 'text.primary',
        }}
      >
        <Box
          sx={{
            '& p': { margin: '0.5em 0' },
            '& p:first-of-type': { marginTop: 0 },
            '& p:last-of-type': { marginBottom: 0 },
            '& code': {
              bgcolor: isOwn ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.08)',
              px: 0.5,
              py: 0.25,
              borderRadius: 0.5,
              fontSize: '0.9em',
              fontFamily: 'Monaco, Menlo, monospace',
            },
            '& pre': {
              bgcolor: isOwn ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.05)',
              p: 1,
              borderRadius: 1,
              overflow: 'auto',
              margin: '0.5em 0',
            },
            '& pre code': { bgcolor: 'transparent', padding: 0 },
            '& ul, & ol': { margin: '0.5em 0', pl: 2 },
            '& li': { margin: '0.25em 0' },
            '& blockquote': {
              borderLeft: 3,
              borderColor: isOwn ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.2)',
              pl: 1,
              margin: '0.5em 0',
            },
            '& table': { borderCollapse: 'collapse', width: '100%', fontSize: '0.9em' },
            '& th, & td': { border: 1, borderColor: 'divider', p: 0.5, textAlign: 'left' },
            '& th': { fontWeight: 600 },
            '& a': { color: 'inherit', textDecoration: 'underline' },
            fontSize: '0.9375rem',
            lineHeight: 1.5,
          }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {content}
          </ReactMarkdown>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.85, display: 'block', textAlign: 'right', mt: 0.5 }}>
          {formatTime(message.date)}
        </Typography>
      </Box>
    </Box>
  )
}

export default MessageBubble
