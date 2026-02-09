import React from 'react'
import './ContactSelector.css'

function ContactSelector({ contacts, selectedContact, onSelectContact }) {
  return (
    <div className="contact-selector">
      <div className="contact-selector-header">
        <h3>联系人</h3>
      </div>
      <div className="contact-list">
        {contacts.length === 0 ? (
          <div className="empty-contacts">
            <p>暂无联系人</p>
            <p className="hint">请在 config.json 中配置联系人</p>
          </div>
        ) : (
          contacts.map(contact => (
            <div
              key={contact.id}
              className={`contact-item ${selectedContact === contact.id ? 'selected' : ''}`}
              onClick={() => onSelectContact(contact.id)}
            >
              <div className="contact-avatar">
                {contact.name.charAt(0).toUpperCase()}
              </div>
              <div className="contact-info">
                <div className="contact-name">{contact.name}</div>
                <div className="contact-id">{contact.id}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ContactSelector
