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
import PersonIcon from '@mui/icons-material/Person'

function ContactSelector({ contacts, selectedContact, onSelectContact, onBack }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          px: { xs: 2, md: 2.5 },
          py: 1.75,
          borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexShrink: 0,
        }}
      >
        {onBack && (
          <IconButton size="small" onClick={onBack} aria-label="返回">
            <ArrowBackIcon sx={{ color: 'grey.600' }} />
          </IconButton>
        )}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1C1C1E', fontSize: '1.05rem' }}>
          联系人
        </Typography>
        <Box
          sx={{
            ml: 'auto',
            px: 1.5,
            py: 0.5,
            borderRadius: 2,
            bgcolor: 'grey.100',
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'grey.600',
          }}
        >
          {contacts.length} 位
        </Box>
      </Box>
      <List sx={{ flex: 1, overflow: 'auto', py: 1, px: 1 }}>
        {contacts.length === 0 ? (
          <Box sx={{ px: 2, py: 6, textAlign: 'center' }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                bgcolor: 'grey.100',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                mb: 2,
                color: 'grey.400',
              }}
            >
              <PersonIcon sx={{ fontSize: 28 }} />
            </Box>
            <Typography variant="body2" sx={{ color: 'grey.500', fontWeight: 500 }}>
              暂无联系人
            </Typography>
            <Typography variant="caption" display="block" sx={{ mt: 0.5, color: 'grey.400' }}>
              请在 config.json 中配置联系人
            </Typography>
          </Box>
        ) : (
          contacts.map((contact) => (
            <ListItemButton
              key={contact.id}
              selected={selectedContact === contact.id}
              onClick={() => onSelectContact(contact.id)}
              sx={{
                borderRadius: 2,
                mx: 0.5,
                my: 0.5,
                py: 1.25,
                px: 1.5,
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  bgcolor: 'rgba(52, 199, 89, 0.1)',
                  '&:hover': {
                    bgcolor: 'rgba(52, 199, 89, 0.15)',
                  },
                },
                '&:hover': {
                  bgcolor: 'rgba(0, 0, 0, 0.03)',
                  transform: 'translateX(2px)',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar
                  sx={{
                    bgcolor: selectedContact === contact.id ? 'primary.main' : 'grey.200',
                    color: selectedContact === contact.id ? '#fff' : 'grey.600',
                    fontWeight: 600,
                    width: 42,
                    height: 42,
                    fontSize: '1rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {contact.name.charAt(0).toUpperCase()}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={contact.name}
                secondary={contact.id}
                primaryTypographyProps={{
                  fontWeight: selectedContact === contact.id ? 600 : 500,
                  noWrap: true,
                  color: selectedContact === contact.id ? 'primary.main' : '#1C1C1E',
                  fontSize: '0.9375rem',
                }}
                secondaryTypographyProps={{
                  noWrap: true,
                  variant: 'caption',
                  color: 'grey.500',
                  fontSize: '0.8125rem',
                }}
              />
              {selectedContact === contact.id && (
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    ml: 1,
                  }}
                />
              )}
            </ListItemButton>
          ))
        )}
      </List>
    </Box>
  )
}

export default ContactSelector
