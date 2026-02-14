import React, { forwardRef, useImperativeHandle, useRef, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MessageBubble from './MessageBubble'

const MessageList = forwardRef(function MessageList({ messages, selectedContact, contacts }, ref) {
  const scrollRef = useRef(null)
  const bottomRef = useRef(null)

  useImperativeHandle(ref, () => ({
    scrollToBottom: (smooth = true) => {
      bottomRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' })
    },
  }))

  useEffect(() => {
    if (messages.length > 0) {
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
      })
    }
  }, [messages.length])

  const selectedContactName = contacts.find(c => c.id === selectedContact)?.name || selectedContact

  if (messages.length === 0) {
    return (
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary',
          gap: 2,
          px: 4,
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(0, 0, 0, 0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
          }}
        >
          📝
        </Box>
        <Box sx={{ textAlign: 'center', maxWidth: 400 }}>
          <Typography sx={{ fontWeight: 600, color: 'grey.600', mb: 0.5 }}>
            暂无消息
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.400', mb: 1 }}>
            发送一条消息开始对话
          </Typography>
          <Typography variant="caption" sx={{ color: 'warning.main', display: 'block', mt: 1 }}>
            💡 如果始终无法加载历史消息，请检查是否授予了"完全磁盘访问权限"
          </Typography>
        </Box>
      </Box>
    )
  }

  return (
    <Box
      ref={scrollRef}
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        px: { xs: 1.5, md: 3 },
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        background: 'linear-gradient(180deg, #FAFAFA 0%, #F5F5F7 100%)',
      }}
    >
      {messages.map((message, index) => {
        const isOwn = Boolean(message?.is_from_me)
        return (
          <MessageBubble
            key={message.id || `msg_${index}_${message.date || Date.now()}`}
            message={message}
            isOwn={isOwn}
            contactName={selectedContactName}
          />
        )
      })}
      <div ref={bottomRef} style={{ height: 8, flexShrink: 0 }} />
    </Box>
  )
})

export default MessageList
