<template>
  <VDialog
    v-model="isOpen"
    max-width="800"
    persistent
    scrollable
  >
    <VCard class="ai-chat-card">
      <!-- Header -->
      <VCardTitle class="ai-chat-header">
        <div class="header-content">
          <div class="ai-avatar">
            <img src="/ClarkLogo.png" alt="Clark AI" class="avatar-image" />
          </div>
          <div class="header-info">
            <h3 class="header-title">Clark</h3>
            <span class="header-status">
              <span class="status-indicator"></span>
              En línea
            </span>
          </div>
        </div>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="close"
        >
          <VIcon icon="ri-close-line" size="20" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <!-- Chat Messages Area -->
      <VCardText ref="chatContainer" class="chat-messages-container">
        <div class="messages-wrapper">
          <!-- Welcome Message -->
          <div v-if="messages.length === 0" class="welcome-message">
            <div class="welcome-icon">
              <img src="/ClarkLogo.png" alt="Clark AI" class="welcome-logo" />
            </div>
            <h4 class="welcome-title">¡Hola! Soy Clark ✨ tu asistente de IA</h4>
            <p class="welcome-text">Estoy aquí para ayudarte con cualquier pregunta</p>
            <p class="welcome-text">¿En qué puedo ayudarte hoy 😊?</p>
          </div>

          <!-- Messages -->
          <div
            v-for="(message, index) in messages"
            :key="index"
            class="message-row"
            :class="message.sender === 'user' ? 'user-message-row' : 'ai-message-row'"
          >
            <div class="ai-message-bubble" :class="message.sender">
              <div v-if="message.sender === 'ai'" class="ai-avatar-small">
                <img src="/ClarkLogo.png" alt="Clark AI" class="avatar-image-small" />
              </div>
              <div class="message-content">
                <div
                  v-if="message.sender === 'ai'"
                  class="message-text markdown-content"
                  v-html="renderMarkdown(message.text)"
                ></div>
                <p v-else class="message-text">{{ message.text }}</p>
              </div>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div v-if="isTyping" class="message-row ai-message-row">
            <div class="ai-message-bubble ai">
              <div class="ai-avatar-small">
                <img src="/ClarkLogo.png" alt="Clark AI" class="avatar-image-small" />
              </div>
              <div class="typing-indicator">
                <span class="typing-text">Pensando</span>
                <span class="typing-dots">
                  <span class="dot"></span>
                  <span class="dot"></span>
                  <span class="dot"></span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </VCardText>

      <VDivider />

      <!-- Input Area -->
      <VCardActions class="chat-input-area">
        <VBtn
          icon
          variant="text"
          size="small"
          @click="toggleQuickActions"
        >
          <VIcon icon="ri-add-circle-line" size="20" />
        </VBtn>

        <!-- Quick Actions Menu -->
        <div v-if="showQuickActions" class="quick-actions-menu">
          <div
            v-for="action in quickActions"
            :key="action.id"
            class="quick-action-item"
            @click="selectQuickAction(action)"
          >
            <VIcon :icon="action.icon" size="18" :color="action.color" />
            <span>{{ action.label }}</span>
          </div>
        </div>

        <VTextField
          v-model="messageInput"
          placeholder="Escribe tu mensaje..."
          variant="outlined"
          density="compact"
          hide-details
          class="message-input-field"
          @keydown.enter="sendMessage"
        />

        <VBtn
          icon
          variant="flat"
          color="primary"
          size="small"
          :disabled="!messageInput.trim()"
          @click="sendMessage"
        >
          <VIcon icon="ri-send-plane-fill" size="18" />
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, watch, nextTick, computed } from 'vue'
import { marked } from 'marked'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(props.modelValue)
const messageInput = ref('')
const messages = ref([])
const isTyping = ref(false)
const chatContainer = ref(null)
const showQuickActions = ref(false)

// Quick Actions
const quickActions = [
  { id: 1, label: 'Resumir texto', icon: 'ri-file-list-3-line', color: 'primary' },
  { id: 2, label: 'Traducir', icon: 'ri-translate-2', color: 'success' },
  { id: 3, label: 'Corregir gramática', icon: 'ri-edit-line', color: 'warning' },
  { id: 4, label: 'Generar ideas', icon: 'ri-lightbulb-line', color: 'info' },
]

watch(() => props.modelValue, (newValue) => {
  isOpen.value = newValue
})

watch(isOpen, (newValue) => {
  emit('update:modelValue', newValue)
  if (!newValue) {
    // Reset cuando se cierra
    showQuickActions.value = false
  }
})

function close() {
  isOpen.value = false
}

function getCurrentTime() {
  const now = new Date()
  return now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}

function sendMessage() {
  if (!messageInput.value.trim()) return

  // Add user message
  messages.value.push({
    sender: 'user',
    text: messageInput.value,
    time: getCurrentTime(),
  })

  const userMessage = messageInput.value
  messageInput.value = ''
  showQuickActions.value = false

  // Scroll to bottom
  nextTick(() => {
    scrollToBottom()
  })

  // Simulate AI response
  simulateAIResponse(userMessage)
}

async function simulateAIResponse(userMessage) {
  isTyping.value = true

  try {
    const requestData = {
      message: userMessage
    }

    // Obtener token de autenticación
    const accessToken = localStorage.getItem('token')

    // Construir la URL completa con la base URL del API
    const streamUrl = `https://85bd63a986a9.ngrok.app/api/b3f2a9c8-6b4e-4f1d-9a13-5d2c7e8f0b6a/whatsapp/receive/request`

    // Enviar la petición POST
    const response = await fetch(streamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken && { 'Authorization': `Bearer ${accessToken}` }),
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // Parsear la respuesta JSON
    const data = await response.json()
    
    // Console.log para ver la respuesta completa de la IA
    console.log('Respuesta completa de la IA:', data)

    // Detener el typing indicator
    isTyping.value = false

    // Extraer el contenido del mensaje según el formato de respuesta
    let content = null
    
    // Verificar si la respuesta tiene el formato {success: true, response: '...'}
    if (data.success && data.response) {
      content = data.response
      console.log('Contenido extraído (formato success/response):', content)
    }
    // Verificar formato alternativo con choices (OpenAI style)
    else if (data.choices && data.choices.length > 0 && data.choices[0].message) {
      content = data.choices[0].message.content
      console.log('Contenido extraído (formato choices):', content)
    }
    
    // Si se extrajo contenido, agregarlo a los mensajes
    if (content) {
      messages.value.push({
        sender: 'ai',
        text: content,
        time: getCurrentTime(),
      })
      nextTick(() => {
        scrollToBottom()
      })
    } else {
      console.log('Formato inesperado - Data completo:', JSON.stringify(data, null, 2))
      throw new Error('Formato de respuesta inesperado')
    }

  } catch (error) {
    isTyping.value = false
    console.error('Streaming error:', error)

    // Agregar mensaje de error
    messages.value.push({
      sender: 'ai',
      text: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta nuevamente.',
      time: getCurrentTime(),
    })

    nextTick(() => {
      scrollToBottom()
    })
  }
}

function scrollToBottom() {
  if (chatContainer.value) {
    const container = chatContainer.value.$el
    container.scrollTop = container.scrollHeight
  }
}

function toggleQuickActions() {
  showQuickActions.value = !showQuickActions.value
}

function selectQuickAction(action) {
  messageInput.value = action.label
  showQuickActions.value = false
  nextTick(() => {
    sendMessage()
  })
}

// Configurar marked
marked.setOptions({
  breaks: true,
  gfm: true,
})

// Función para renderizar markdown
function renderMarkdown(text) {
  if (!text) return ''
  return marked(text)
}
</script>

<style scoped>
.ai-chat-card {
  display: flex;
  flex-direction: column;
  height: 600px;
}

/* Header */
.ai-chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: linear-gradient(135deg,
    rgb(var(--v-theme-primary)) 0%,
    rgb(var(--v-theme-secondary)) 100%);
  color: white;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.ai-chat-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.1) 0%,
    transparent 50%,
    rgba(0, 0, 0, 0.05) 100%);
  pointer-events: none;
}

.ai-chat-header::after {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 14px;
  position: relative;
  z-index: 1;
}

.ai-avatar {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(12px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
  overflow: hidden;
}

.ai-avatar:hover {
  transform: scale(1.05) rotate(5deg);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.avatar-image {
  width: 80%;
  height: 80%;
  object-fit: contain;
  border-radius: 50%;
}

.header-info {
  display: flex;
  flex-direction: column;
}

.ai-chat-header > :deep(.v-btn) {
  position: relative;
  z-index: 1;
}

.header-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0;
  color: white;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  letter-spacing: 0.3px;
}

.header-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  opacity: 0.9;
}

.status-indicator {
  width: 8px;
  height: 8px;
  background: #4caf50;
  border-radius: 50%;
  box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
  animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse-ring {
  0% {
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
  }
  50% {
    box-shadow: 0 0 0 4px rgba(76, 175, 80, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(76, 175, 80, 0);
  }
}

/* Messages Container */
.chat-messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: rgb(var(--v-theme-background));
}

.messages-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Welcome Message */
.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 32px;
  text-align: center;
  animation: fadeIn 0.6s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.welcome-icon {
  width: 120px;
  height: 120px;
  /* background: linear-gradient(135deg,
    rgba(var(--v-theme-primary), 0.12) 0%,
    rgba(var(--v-theme-secondary), 0.08) 100%); */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  /* border: 2px solid rgba(var(--v-theme-primary), 0.2);
  box-shadow: 0 8px 32px rgba(var(--v-theme-primary), 0.15),
              inset 0 1px 0 rgba(255, 255, 255, 0.2); */
  animation: float 3s ease-in-out infinite;
  position: relative;
}

.welcome-icon::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%,
    rgba(255, 255, 255, 0.3) 0%,
    transparent 60%);
  pointer-events: none;
}

.welcome-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  position: relative;
  z-index: 1;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-8px) scale(1.02);
  }
}

.welcome-title {
  font-size: 1.35rem;
  font-weight: 700;
  margin-bottom: 12px;
  color: rgb(var(--v-theme-on-surface));
  background: linear-gradient(135deg,
    rgb(var(--v-theme-primary)) 0%,
    rgb(var(--v-theme-secondary)) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.welcome-text {
  color: rgba(var(--v-theme-on-surface), 0.7);
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 6px;
}

.welcome-text:last-child {
  margin-bottom: 0;
}

/* Message Rows */
.message-row {
  display: flex;
  margin-bottom: 8px;
}

.user-message-row {
  justify-content: flex-end;
}

.ai-message-row {
  justify-content: flex-start;
}

/* Message Bubbles */
.ai-message-bubble {
  display: flex;
  gap: 8px;
  max-width: 70%;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.ai-message-bubble.user .message-content {
  background: rgb(var(--v-theme-primary));
  color: white;
  border-radius: 20px 20px 4px 20px;
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.3),
              0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.ai-message-bubble.user .message-content:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(var(--v-theme-primary), 0.35),
              0 3px 6px rgba(0, 0, 0, 0.15);
}

.ai-message-bubble.ai .message-content {
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  color: rgb(var(--v-theme-on-surface));
  border-radius: 20px 20px 20px 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05),
              0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
  backdrop-filter: blur(8px);
}

.ai-message-bubble.ai .message-content:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08),
              0 2px 4px rgba(0, 0, 0, 0.06);
  border-color: rgba(var(--v-theme-primary), 0.15);
}

.ai-avatar-small {
  width: 32px;
  height: 32px;
  background: transparent;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: white;
  box-shadow: none;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
  overflow: hidden;
}

.ai-avatar-small:hover {
  transform: scale(1.1) rotate(5deg);
}

.avatar-image-small {
  width: 80%;
  height: 80%;
  object-fit: contain;
  border-radius: 50%;
}

.message-content {
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message-text {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.4;
  word-wrap: break-word;
}

.message-time {
  font-size: 0.7rem;
  opacity: 0.7;
  align-self: flex-end;
}

/* Typing Indicator */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 14px 18px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  border-radius: 20px 20px 20px 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05),
              0 1px 2px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(8px);
}

.typing-text {
  font-size: 0.95rem;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 500;
  margin-right: 2px;
}

.typing-dots {
  display: inline-flex;
  align-items: baseline;
  min-width: 20px;
}

.typing-dots .dot {
  width: 6px;
  height: 6px;
  margin: 0 2px;
  background-color: rgba(var(--v-theme-on-surface), 0.5);
  border-radius: 50%;
  display: inline-block;
  animation: dotFlashing 1.5s infinite;
}

.typing-dots .dot:nth-child(1) {
  animation-delay: 0s;
}

.typing-dots .dot:nth-child(2) {
  animation-delay: 0.3s;
}

.typing-dots .dot:nth-child(3) {
  animation-delay: 0.6s;
}

@keyframes dotFlashing {
  0%, 60%, 100% {
    opacity: 0.2;
    transform: scale(0.8);
  }
  30% {
    opacity: 1;
    transform: scale(1.1);
  }
}

/* Input Area */
.chat-input-area {
  padding: 18px 24px;
  gap: 12px;
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  position: relative;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.04);
}

.message-input-field {
  flex: 1;
}

.message-input-field :deep(.v-field) {
  border-radius: 28px;
  background: rgba(var(--v-theme-on-surface), 0.04);
  border-color: rgba(var(--v-theme-on-surface), 0.12);
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.message-input-field :deep(.v-field:hover) {
  background: rgba(var(--v-theme-on-surface), 0.06);
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.message-input-field :deep(.v-field--focused) {
  background: rgba(var(--v-theme-on-surface), 0.02);
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.1);
}

/* Button Styles */
.chat-input-area :deep(.v-btn) {
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.chat-input-area :deep(.v-btn--variant-text:hover) {
  transform: scale(1.1);
  background: rgba(var(--v-theme-on-surface), 0.08);
}

.chat-input-area :deep(.v-btn--variant-flat:not(.v-btn--disabled):hover) {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.4);
}

.chat-input-area :deep(.v-btn--variant-flat:not(.v-btn--disabled):active) {
  transform: translateY(0) scale(1);
}

.chat-input-area :deep(.v-btn--disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-chat-header :deep(.v-btn) {
  transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.ai-chat-header :deep(.v-btn:hover) {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg) scale(1.1);
}

/* Quick Actions Menu */
.quick-actions-menu {
  position: absolute;
  bottom: 76px;
  left: 24px;
  background: rgb(var(--v-theme-surface));
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12),
              0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 10px;
  min-width: 220px;
  z-index: 10;
  animation: fadeIn 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  backdrop-filter: blur(12px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.quick-action-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.quick-action-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg,
    rgba(var(--v-theme-primary), 0) 0%,
    rgba(var(--v-theme-primary), 0.05) 100%);
  opacity: 0;
  transition: opacity 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.quick-action-item:hover {
  background: rgba(var(--v-theme-primary), 0.08);
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.15);
}

.quick-action-item:hover::before {
  opacity: 1;
}

.quick-action-item:active {
  transform: translateX(2px) scale(0.98);
}

.quick-action-item span {
  font-size: 0.9rem;
  color: rgb(var(--v-theme-on-surface));
  position: relative;
  z-index: 1;
  font-weight: 500;
}

.quick-action-item :deep(.v-icon) {
  position: relative;
  z-index: 1;
  transition: transform 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.quick-action-item:hover :deep(.v-icon) {
  transform: scale(1.1);
}

/* Scrollbar */
.chat-messages-container::-webkit-scrollbar {
  width: 8px;
}

.chat-messages-container::-webkit-scrollbar-track {
  background: rgba(var(--v-theme-on-surface), 0.03);
  border-radius: 4px;
  margin: 8px 0;
}

.chat-messages-container::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg,
    rgba(var(--v-theme-primary), 0.4) 0%,
    rgba(var(--v-theme-secondary), 0.3) 100%);
  border-radius: 4px;
  border: 2px solid transparent;
  background-clip: padding-box;
  transition: background 0.3s ease;
}

.chat-messages-container::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg,
    rgba(var(--v-theme-primary), 0.6) 0%,
    rgba(var(--v-theme-secondary), 0.5) 100%);
  background-clip: padding-box;
}

/* Markdown Styles */
.markdown-content {
  font-size: 0.95rem;
  line-height: 1.6;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3),
.markdown-content :deep(h4),
.markdown-content :deep(h5),
.markdown-content :deep(h6) {
  margin-top: 16px;
  margin-bottom: 8px;
  font-weight: 600;
  line-height: 1.3;
}

.markdown-content :deep(h1) { font-size: 1.5rem; }
.markdown-content :deep(h2) { font-size: 1.3rem; }
.markdown-content :deep(h3) { font-size: 1.15rem; }
.markdown-content :deep(h4) { font-size: 1.05rem; }
.markdown-content :deep(h5) { font-size: 1rem; }
.markdown-content :deep(h6) { font-size: 0.95rem; }

.markdown-content :deep(p) {
  margin: 8px 0;
}

.markdown-content :deep(ul),
.markdown-content :deep(ol) {
  margin: 8px 0;
  padding-left: 24px;
}

.markdown-content :deep(li) {
  margin: 4px 0;
}

.markdown-content :deep(code) {
  background: rgba(var(--v-theme-on-surface), 0.08);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.9em;
}

.markdown-content :deep(pre) {
  background: rgba(var(--v-theme-on-surface), 0.08);
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 12px 0;
}

.markdown-content :deep(pre code) {
  background: transparent;
  padding: 0;
  font-size: 0.85rem;
  line-height: 1.5;
}

.markdown-content :deep(blockquote) {
  border-left: 4px solid rgb(var(--v-theme-primary));
  padding-left: 16px;
  margin: 12px 0;
  color: rgba(var(--v-theme-on-surface), 0.8);
  font-style: italic;
}

.markdown-content :deep(a) {
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
}

.markdown-content :deep(a:hover) {
  text-decoration: underline;
}

.markdown-content :deep(strong) {
  font-weight: 600;
}

.markdown-content :deep(em) {
  font-style: italic;
}

.markdown-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 12px 0;
}

.markdown-content :deep(table th),
.markdown-content :deep(table td) {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.2);
  padding: 8px 12px;
  text-align: left;
}

.markdown-content :deep(table th) {
  background: rgba(var(--v-theme-primary), 0.1);
  font-weight: 600;
}

.markdown-content :deep(hr) {
  border: none;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.2);
  margin: 16px 0;
}

.markdown-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 8px 0;
}
</style>
