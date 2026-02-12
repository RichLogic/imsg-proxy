import React, { forwardRef, useImperativeHandle, useRef, useEffect } from 'react'
import Box from '@mui/material/Box'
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
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.50',
          color: 'text.secondary',
        }}
      >
        <Box>暂无消息</Box>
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
        bgcolor: 'grey.50',
        px: 2,
        py: 1.5,
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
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
      <div ref={bottomRef} style={{ height: 1, flexShrink: 0 }} />
    </Box>
  )
})

export default MessageList
