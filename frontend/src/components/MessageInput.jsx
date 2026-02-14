import React, { useState, useRef, useCallback, useEffect } from 'react'
import {
  Editor,
  EditorState,
  ContentState,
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
  const isComposingRef = useRef(false)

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
    // 如果正在使用输入法（中文输入），不拦截任何按键
    if (isComposingRef.current) {
      return getDefaultKeyBinding(e)
    }

    // Shift+Enter 换行（不处理，交给默认行为）
    if (e.key === 'Enter' && e.shiftKey && !e.ctrlKey && !e.metaKey) {
      return getDefaultKeyBinding(e)
    }

    // Enter 发送消息（不带修饰键）
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      return 'submit'
    }

    // Ctrl+Enter / Cmd+Enter 也发送消息
    if (KeyBindingUtil.hasCommandModifier(e) && e.key === 'Enter') {
      return 'submit'
    }

    return getDefaultKeyBinding(e)
  }, [])

  // 监听输入法组合事件
  useEffect(() => {
    const editorElement = editorRef.current?.editor
    if (!editorElement) return

    const handleCompositionStart = () => {
      isComposingRef.current = true
    }

    const handleCompositionEnd = () => {
      isComposingRef.current = false
    }

    // 使用 capture 阶段确保在 Draft.js 处理之前捕获事件
    editorElement.addEventListener('compositionstart', handleCompositionStart, true)
    editorElement.addEventListener('compositionend', handleCompositionEnd, true)

    return () => {
      editorElement.removeEventListener('compositionstart', handleCompositionStart, true)
      editorElement.removeEventListener('compositionend', handleCompositionEnd, true)
    }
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
          placeholder="输入消息... (Enter 发送，Shift+Enter 换行)"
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
