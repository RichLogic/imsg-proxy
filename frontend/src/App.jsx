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
    primary: { main: '#34C759', contrastText: '#fff' }, // iOS 风格绿色
    secondary: { main: '#5856D6', contrastText: '#fff' }, // iOS 风格紫色
    background: { default: 'transparent', paper: '#ffffff' },
    grey: {
      50: '#F5F5F7',
      100: '#E8E8ED',
      200: '#D1D1D6',
      300: '#C7C7CC',
      400: '#8E8E93',
      500: '#636366',
      600: '#48484A',
      700: '#3A3A3C',
      800: '#2C2C2E',
      900: '#1C1C1E',
    },
    text: {
      primary: '#1C1C1E',
      secondary: '#636366',
    },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
    h6: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle1: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle2: { fontWeight: 600 },
    body1: { letterSpacing: '-0.01em' },
    body2: { letterSpacing: '-0.01em' },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        },
      },
    },
  },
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
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(data => {
        const contactsList = data?.contacts || []
        setContacts(contactsList)
        if (contactsList.length > 0 && !selectedContact) {
          setSelectedContact(contactsList[0].id)
        }
      })
      .catch(() => {
        setContacts([])
      })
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
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: 'transparent' }}>
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
            color: 'text.primary',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, minHeight: 56 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton
                color="inherit"
                onClick={() => setSidebarOpen(o => !o)}
                aria-label={sidebarOpen ? '关闭联系人栏' : '打开联系人栏'}
                sx={{
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'rgba(52, 199, 89, 0.1)' },
                }}
              >
                {sidebarOpen ? <ChevronRightIcon /> : <MenuIcon />}
              </IconButton>
              <Typography variant="h6" component="h1" sx={{ fontWeight: 700, color: '#1C1C1E' }}>
                iMessage Proxy
              </Typography>
            </Box>
            <Chip
              label={wsConnected ? '已连接' : '未连接'}
              size="small"
              color={wsConnected ? 'success' : 'default'}
              sx={{
                fontWeight: 500,
                bgcolor: wsConnected ? 'rgba(52, 199, 89, 0.12)' : 'rgba(120, 120, 128, 0.12)',
                color: wsConnected ? '#34C759' : '#8E8E93',
                border: 'none',
                '& .MuiChip-icon': { ml: 0 },
              }}
            />
          </Toolbar>
        </AppBar>

        <Box sx={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden', gap: { md: 2 }, p: { md: 2 } }}>
          <Box
            sx={{
              width: { xs: '100%', md: 280 },
              flexShrink: 0,
              borderRadius: { md: 2 },
              bgcolor: { md: 'background.paper' },
              border: { md: '1px solid rgba(0,0,0,0.06)' },
              boxShadow: { md: '0 2px 12px rgba(0,0,0,0.04)' },
              display: (isMobile && !selectedContact) || (!isMobile && sidebarOpen) ? 'flex' : 'none',
              flexDirection: 'column',
              overflow: 'hidden',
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
              borderRadius: { md: 2 },
              bgcolor: { md: 'background.paper' },
              border: { md: '1px solid rgba(0,0,0,0.06)' },
              boxShadow: { md: '0 2px 12px rgba(0,0,0,0.04)' },
              overflow: 'hidden',
            }}
          >
            {selectedContact ? (
              <>
                <Paper
                  elevation={0}
                  sx={{
                    px: { xs: 2, md: 3 },
                    py: 1.5,
                    borderBottom: '1px solid rgba(0,0,0,0.06)',
                    flexShrink: 0,
                    bgcolor: 'transparent',
                  }}
                >
                  {isMobile && (
                    <Typography
                      variant="body2"
                      sx={{
                        cursor: 'pointer',
                        mb: 0.5,
                        color: 'primary.main',
                        fontWeight: 500,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                      }}
                      onClick={() => setSelectedContact(null)}
                    >
                      ← 返回
                    </Typography>
                  )}
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1C1C1E', fontSize: '1.1rem' }}>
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
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'text.secondary',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: 'rgba(52, 199, 89, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                  }}
                >
                  💬
                </Box>
                <Typography sx={{ fontWeight: 500, color: 'grey.500' }}>请选择一个联系人开始聊天</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App
