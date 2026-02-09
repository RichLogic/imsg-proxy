import React, { useState, useEffect, useRef } from 'react'
import ContactSelector from './components/ContactSelector'
import MessageList from './components/MessageList'
import MessageInput from './components/MessageInput'
import './App.css'

function App() {
  const [contacts, setContacts] = useState([])
  const [selectedContact, setSelectedContact] = useState(null)
  const [messages, setMessages] = useState([])
  const [wsConnected, setWsConnected] = useState(false)
  const wsRef = useRef(null)
  const messagesEndRef = useRef(null)

  // 加载联系人列表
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

  // 加载历史消息
  useEffect(() => {
    if (selectedContact) {
      fetch(`/api/messages/${encodeURIComponent(selectedContact)}?limit=100`)
        .then(res => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`)
          }
          return res.json()
        })
        .then(data => {
          const messages = data.messages || []
          // 按日期倒序排序（最新的在前，但显示时会反转）
          messages.sort((a, b) => {
            const dateA = a.date ? new Date(a.date).getTime() : 0
            const dateB = b.date ? new Date(b.date).getTime() : 0
            return dateB - dateA  // 倒序：最新的在前
          })
          // 反转数组，让最新的在底部（聊天界面通常最新消息在底部）
          messages.reverse()
          setMessages(messages)
          // 第一次加载时立即滚动到底部（不使用平滑滚动，更快）
          setTimeout(() => {
            scrollToBottom(false)
          }, 300)
        })
        .catch(() => {
          setMessages([])
        })
    } else {
      setMessages([])
    }
  }, [selectedContact])

  // 滚动到底部的函数
  const scrollToBottom = (smooth = true) => {
    const scroll = () => {
      const messageList = document.querySelector('.message-list')
      if (messageList) {
        messageList.scrollTop = messageList.scrollHeight
      }
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ 
          behavior: smooth ? 'smooth' : 'auto', 
          block: 'end',
          inline: 'nearest'
        })
      }
    }
    
    requestAnimationFrame(() => {
      setTimeout(scroll, 50)
      setTimeout(scroll, 200)
      setTimeout(scroll, 500)
    })
  }

  // 当消息更新时自动滚动到底部
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom(true)
    }
  }, [messages])

  // WebSocket 连接
  useEffect(() => {
    const connectWebSocket = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.host}/ws`
      
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setWsConnected(true)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'new_message') {
            const message = data.data
            // 只显示当前选中联系人的消息
            if (message.contact_id === selectedContact) {
              setMessages(prev => {
                // 检查是否已存在（避免重复）
                const exists = prev.some(m => {
                  if (m.id === message.id && message.id) {
                    return true
                  }
                  if (m.id && m.id.startsWith('temp_') && message.id && !message.id.startsWith('temp_')) {
                    return false
                  }
                  if (m.text === message.text && 
                      m.date === message.date && 
                      m.is_from_me === message.is_from_me) {
                    return true
                  }
                  return false
                })
                
                if (exists) {
                  return prev
                }
                
                const filtered = prev.filter(m => !(m.id && m.id.startsWith('temp_') && m.text === message.text))
                return [...filtered, message]
              })
            }
          }
        } catch (error) {
          // 静默处理错误
        }
      }

      ws.onerror = () => {
        setWsConnected(false)
      }

      ws.onclose = () => {
        setWsConnected(false)
        setTimeout(connectWebSocket, 5000)
      }
    }

    connectWebSocket()

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [selectedContact])

  // 发送消息
  const handleSendMessage = async (text) => {
    if (!selectedContact || !text.trim()) return

    const messageText = text.trim()
    
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contact_id: selectedContact,
          text: messageText,
        }),
      })

      if (response.ok) {
        // 不立即添加消息，等待 WebSocket 推送真实消息
      } else {
        const error = await response.json()
        alert(`发送失败: ${error.detail || '未知错误'}`)
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      alert('发送消息失败，请检查网络连接')
    }
  }

  const selectedContactName = contacts.find(c => c.id === selectedContact)?.name || selectedContact

  return (
    <div className="app">
      <div className="app-header">
        <h1>iMessage Proxy</h1>
        <div className="status">
          <span className={`status-indicator ${wsConnected ? 'connected' : 'disconnected'}`}></span>
          <span>{wsConnected ? '已连接' : '未连接'}</span>
        </div>
      </div>
      
      <div className="app-body">
        <div className="sidebar">
          <ContactSelector
            contacts={contacts}
            selectedContact={selectedContact}
            onSelectContact={setSelectedContact}
          />
        </div>
        
        <div className="main-content">
          {selectedContact ? (
            <>
              <div className="chat-header">
                <h2>{selectedContactName}</h2>
              </div>
              <MessageList
                messages={messages}
                selectedContact={selectedContact}
                contacts={contacts}
              />
              <div ref={messagesEndRef} style={{ height: '1px', width: '100%' }} />
              <MessageInput onSend={handleSendMessage} />
            </>
          ) : (
            <div className="empty-state">
              <p>请选择一个联系人开始聊天</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
