import React, { useState, useEffect, useRef, useCallback } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Box from '@mui/material/Box'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import MenuIcon from '@mui/icons-material/Menu'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ContactSelector from './components/ContactSelector'
import MessageList from './components/MessageList'
import MessageInput from './components/MessageInput'

const theme = createTheme({
  palette: {
    primary: { main: '#6EE87F', contrastText: '#fff' }, // iMessage 风格浅绿
    background: { default: '#f5f5f5', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
})

function App() {
  const [contacts, setContacts] = useState([])
  const [selectedContact, setSelectedContact] = useState(null)
  const [messages, setMessages] = useState([])
  const [wsConnected, setWsConnected] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const wsRef = useRef(null)
  const listRef = useRef(null)
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const scrollToBottom = useCallback((smooth = true) => {
    if (listRef.current) {
      listRef.current.scrollToBottom(smooth)
    }
  }, [])

  useEffect(() => {
    fetch('/api/contacts')
      .then(res => res.json())
      .then(data => {
        setContacts(data.contacts)
        if (data.contacts.length > 0) {
          setSelectedContact(data.contacts[0].id)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (selectedContact) {
      fetch(`/api/messages/${encodeURIComponent(selectedContact)}?limit=100`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`)
          return res.json()
        })
        .then(data => {
          const msgs = data.messages || []
          msgs.sort((a, b) => {
            const dateA = a.date ? new Date(a.date).getTime() : 0
            const dateB = b.date ? new Date(b.date).getTime() : 0
            return dateB - dateA
          })
          msgs.reverse()
          setMessages(msgs)
          setTimeout(() => scrollToBottom(false), 300)
        })
        .catch(() => setMessages([]))
    } else {
      setMessages([])
    }
  }, [selectedContact, scrollToBottom])

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom(true)
    }
  }, [messages, scrollToBottom])

  useEffect(() => {
    const connectWebSocket = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.host}/ws`
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => setWsConnected(true)
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'new_message') {
            const message = data.data
            if (message.contact_id === selectedContact) {
              setMessages(prev => {
                const exists = prev.some(m => {
                  if (m.id === message.id && message.id) return true
                  if (m.id?.startsWith('temp_') && message.id && !message.id.startsWith('temp_')) return false
                  if (m.text === message.text && m.date === message.date && m.is_from_me === message.is_from_me) return true
                  return false
                })
                if (exists) return prev
                const filtered = prev.filter(m => !(m.id?.startsWith('temp_') && m.text === message.text))
                return [...filtered, message]
              })
            }
          }
        } catch (_) {}
      }
      ws.onerror = () => setWsConnected(false)
      ws.onclose = () => {
        setWsConnected(false)
        setTimeout(connectWebSocket, 5000)
      }
    }
    connectWebSocket()
    return () => { if (wsRef.current) wsRef.current.close() }
  }, [selectedContact])

  const handleSendMessage = async (text) => {
    if (!selectedContact || !text.trim()) return
    const messageText = text.trim()
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact_id: selectedContact, text: messageText }),
      })
      if (!response.ok) {
        const error = await response.json()
        alert(`发送失败: ${error.detail || '未知错误'}`)
      }
    } catch (error) {
      alert('发送消息失败，请检查网络连接')
    }
  }

  const selectedContactName = contacts.find(c => c.id === selectedContact)?.name || selectedContact

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <AppBar position="static" color="primary" elevation={1}>
          <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton
                color="inherit"
                onClick={() => setSidebarOpen(o => !o)}
                aria-label={sidebarOpen ? '关闭联系人栏' : '打开联系人栏'}
              >
                {sidebarOpen ? <ChevronRightIcon /> : <MenuIcon />}
              </IconButton>
              <Typography variant="h6" component="h1" sx={{ fontWeight: 600 }}>
                iMessage Proxy
              </Typography>
            </Box>
            <Chip
              label={wsConnected ? '已连接' : '未连接'}
              size="small"
              color={wsConnected ? 'success' : 'default'}
              sx={{ '& .MuiChip-icon': { ml: 0 } }}
            />
          </Toolbar>
        </AppBar>

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <Box
            sx={{
              width: { xs: '100%', md: 280 },
              flexShrink: 0,
              borderRight: { md: 1 },
              borderColor: { md: 'divider' },
              display: (isMobile && !selectedContact) || (!isMobile && sidebarOpen) ? 'flex' : 'none',
              flexDirection: 'column',
            }}
          >
            <ContactSelector
              contacts={contacts}
              selectedContact={selectedContact}
              onSelectContact={setSelectedContact}
              onBack={isMobile ? () => setSelectedContact(null) : undefined}
            />
          </Box>

          <Box
            sx={{
              flex: 1,
              display: selectedContact ? 'flex' : { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              minWidth: 0,
            }}
          >
            {selectedContact ? (
              <>
                <Paper
                  elevation={0}
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderBottom: 1,
                    borderColor: 'divider',
                    flexShrink: 0,
                  }}
                >
                  {isMobile && (
                    <Typography
                      variant="body2"
                      sx={{ cursor: 'pointer', mb: 0.5 }}
                      onClick={() => setSelectedContact(null)}
                    >
                      ← 返回
                    </Typography>
                  )}
                  <Typography variant="subtitle1" fontWeight={600}>
                    {selectedContactName}
                  </Typography>
                </Paper>
                <MessageList
                  ref={listRef}
                  messages={messages}
                  selectedContact={selectedContact}
                  contacts={contacts}
                />
                <MessageInput onSend={handleSendMessage} />
              </>
            ) : (
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'text.secondary',
                }}
              >
                <Typography>请选择一个联系人开始聊天</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App
