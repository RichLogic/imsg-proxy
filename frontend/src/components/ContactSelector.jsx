import React from 'react'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

function ContactSelector({ contacts, selectedContact, onSelectContact, onBack }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexShrink: 0,
        }}
      >
        {onBack && (
          <IconButton size="small" onClick={onBack} aria-label="返回">
            <ArrowBackIcon />
          </IconButton>
        )}
        <Typography variant="subtitle1" fontWeight={600}>
          联系人
        </Typography>
      </Box>
      <List sx={{ flex: 1, overflow: 'auto', py: 0 }}>
        {contacts.length === 0 ? (
          <Box sx={{ px: 2, py: 4, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="body2">暂无联系人</Typography>
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              请在 config.json 中配置联系人
            </Typography>
          </Box>
        ) : (
          contacts.map(contact => (
            <ListItemButton
              key={contact.id}
              selected={selectedContact === contact.id}
              onClick={() => onSelectContact(contact.id)}
              sx={{ borderRadius: 1, mx: 1, mt: 0.5 }}
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {contact.name.charAt(0).toUpperCase()}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={contact.name}
                secondary={contact.id}
                primaryTypographyProps={{ fontWeight: 500, noWrap: true }}
                secondaryTypographyProps={{ noWrap: true, variant: 'caption' }}
              />
            </ListItemButton>
          ))
        )}
      </List>
    </Box>
  )
}

export default ContactSelector
