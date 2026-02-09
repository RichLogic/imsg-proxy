import React from 'react'
import MessageBubble from './MessageBubble'
import './MessageList.css'

function MessageList({ messages, selectedContact, contacts }) {
  const selectedContactName = contacts.find(c => c.id === selectedContact)?.name || selectedContact

  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="empty-messages">
          <p>暂无消息</p>
        </div>
      ) : (
        messages.map((message, index) => {
          // 确保 is_from_me 是布尔值
          const isOwn = Boolean(message.is_from_me)
          return (
            <MessageBubble
              key={message.id || `msg_${index}_${message.date || Date.now()}`}
              message={message}
              isOwn={isOwn}
              contactName={selectedContactName}
            />
          )
        })
      )}
    </div>
  )
}

export default MessageList
