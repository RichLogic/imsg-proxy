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
        p: 1.5,
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 44,
          maxHeight: 160,
          p: 1,
          borderRadius: 2,
          border: 1,
          borderColor: 'divider',
          bgcolor: 'grey.50',
          cursor: 'text',
          overflow: 'auto',
          '& .DraftEditor-root': { minHeight: 32 },
          '& .DraftEditor-editorContainer': { minHeight: 32 },
          '& .public-DraftEditor-content': { minHeight: 32 },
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
        color="primary"
        onClick={handleSend}
        disabled={!hasText}
        sx={{ flexShrink: 0 }}
        aria-label="发送"
      >
        <SendIcon />
      </IconButton>
    </Box>
  )
}

export default MessageInput
