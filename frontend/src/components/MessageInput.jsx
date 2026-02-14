import React, { useState, useRef, useCallback } from 'react'
import {
  Editor,
  EditorState,
  ContentState,
  Modifier,
  getDefaultKeyBinding,
  KeyBindingUtil,
} from 'draft-js'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import SendIcon from '@mui/icons-material/Send'
import 'draft-js/dist/Draft.css'

function MessageInput({ onSend }) {
  const [editorState, setEditorState] = useState(() => EditorState.createEmpty())
  const editorRef = useRef(null)

  const getPlainText = useCallback(() => {
    return editorState.getCurrentContent().getPlainText('')
  }, [editorState])

  const handleSend = useCallback(() => {
    const text = getPlainText().trim()
    if (text) {
      onSend(text)
      setEditorState(EditorState.createWithContent(ContentState.createFromText('')))
    }
  }, [onSend, getPlainText])

  const handleKeyCommand = useCallback((command) => {
    if (command === 'submit') {
      handleSend()
      return 'handled'
    }
    return 'not-handled'
  }, [handleSend])

  const mapKeyToEditorCommand = useCallback((e) => {
    if (KeyBindingUtil.hasCommandModifier(e) && e.key === 'Enter') {
      return 'submit' // Ctrl+Enter / Cmd+Enter
    }
    return getDefaultKeyBinding(e)
  }, [])

  const hasText = getPlainText().trim().length > 0

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2 },
        borderTop: '1px solid rgba(0, 0, 0, 0.06)',
        bgcolor: 'background.paper',
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 44,
          maxHeight: 160,
          px: 2,
          py: 1,
          borderRadius: 2,
          border: '1.5px solid',
          borderColor: 'grey.200',
          bgcolor: 'grey.50',
          cursor: 'text',
          overflow: 'auto',
          transition: 'all 0.2s ease',
          '&:hover': {
            borderColor: 'grey.300',
            bgcolor: '#fff',
          },
          '&:focus-within': {
            borderColor: 'primary.main',
            bgcolor: '#fff',
            boxShadow: '0 0 0 3px rgba(52, 199, 89, 0.1)',
          },
          '& .DraftEditor-root': {
            minHeight: 24,
            fontSize: '0.9375rem',
            lineHeight: 1.5,
          },
          '& .DraftEditor-editorContainer': { minHeight: 24 },
          '& .public-DraftEditor-content': { minHeight: 24 },
        }}
        onClick={() => editorRef.current?.focus()}
      >
        <Editor
          ref={editorRef}
          editorState={editorState}
          onChange={setEditorState}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={mapKeyToEditorCommand}
          placeholder="输入消息... (支持 Markdown，Enter 换行，Ctrl+Enter 发送)"
        />
      </Box>
      <IconButton
        onClick={handleSend}
        disabled={!hasText}
        sx={{
          flexShrink: 0,
          width: 44,
          height: 44,
          bgcolor: hasText ? 'primary.main' : 'transparent',
          color: hasText ? '#fff' : 'grey.400',
          transition: 'all 0.2s ease',
          '&:hover': {
            bgcolor: hasText ? '#2CB84A' : 'transparent',
            transform: hasText ? 'scale(1.05)' : 'none',
          },
          '&:active': {
            transform: hasText ? 'scale(0.95)' : 'none',
          },
          '&.Mui-disabled': {
            bgcolor: 'transparent',
          },
          boxShadow: hasText ? '0 2px 8px rgba(52, 199, 89, 0.35)' : 'none',
        }}
        aria-label="发送"
      >
        <SendIcon sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  )
}

export default MessageInput
