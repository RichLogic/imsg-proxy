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
        animation: 'messageSlideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Box
        sx={{
          maxWidth: { xs: '85%', sm: '75%', md: '70%' },
          px: 2,
          py: 1.25,
          borderRadius: isOwn ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
          bgcolor: isOwn ? '#34C759' : '#F5F5F7',
          color: isOwn ? '#fff' : '#1C1C1E',
          boxShadow: isOwn
            ? '0 2px 8px rgba(52, 199, 89, 0.25)'
            : '0 2px 8px rgba(0, 0, 0, 0.04)',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: isOwn
              ? '0 4px 12px rgba(52, 199, 89, 0.3)'
              : '0 4px 12px rgba(0, 0, 0, 0.06)',
          },
        }}
      >
        <Box
          sx={{
            '& p': { margin: '0.4em 0', lineHeight: 1.5 },
            '& p:first-of-type': { marginTop: 0 },
            '& p:last-of-type': { marginBottom: 0 },
            '& code': {
              bgcolor: isOwn ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.06)',
              px: 0.6,
              py: 0.2,
              borderRadius: 0.5,
              fontSize: '0.875em',
              fontFamily: 'SF Mono, Monaco, Menlo, monospace',
            },
            '& pre': {
              bgcolor: isOwn ? 'rgba(0,0,0,0.25)' : '#1C1C1E',
              p: 1.5,
              borderRadius: 2,
              overflow: 'auto',
              margin: '0.75em 0',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            },
            '& pre code': { bgcolor: 'transparent', padding: 0, color: '#E8E8ED' },
            '& ul, & ol': { margin: '0.5em 0', pl: 2 },
            '& li': { margin: '0.2em 0' },
            '& blockquote': {
              borderLeft: 3,
              borderColor: isOwn ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.2)',
              pl: 1.5,
              margin: '0.5em 0',
              fontStyle: 'italic',
            },
            '& table': { borderCollapse: 'collapse', width: '100%', fontSize: '0.9em' },
            '& th, & td': {
              border: 1,
              borderColor: isOwn ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
              p: 0.75,
              textAlign: 'left',
            },
            '& th': { fontWeight: 600, bgcolor: isOwn ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.03)' },
            '& a': {
              color: 'inherit',
              textDecoration: 'underline',
              textUnderlineOffset: '0.15em',
            },
            '& h1, & h2, & h3, & h4': {
              margin: '0.75em 0 0.5em',
              fontWeight: 600,
              lineHeight: 1.3,
            },
            '& h1:first-child, & h2:first-child, & h3:first-child, & h4:first-child': {
              marginTop: 0,
            },
            fontSize: '0.9375rem',
            lineHeight: 1.5,
          }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {content}
          </ReactMarkdown>
        </Box>
        <Typography
          variant="caption"
          sx={{
            opacity: isOwn ? 0.85 : 0.6,
            display: 'block',
            textAlign: 'right',
            mt: 0.75,
            fontSize: '0.7rem',
            fontWeight: 400,
          }}
        >
          {formatTime(message.date)}
        </Typography>
      </Box>
    </Box>
  )
}

export default MessageBubble
