// src/views/apps/chat/useChatStore.js
import { defineStore } from 'pinia'
import { chatContactsData, chatMessagesData, userData } from './chatDataMock'

export const useChatStore = defineStore('chat', {
  state: () => ({
    contacts: [],
    chatsContacts: [],
    profileUser: undefined,
    activeChat: null,
  }),
  actions: {
    async fetchChatsAndContacts(q = '') {
      // Simulamos la petición usando datos locales
      const filteredContacts = chatContactsData.filter(contact =>
        !q || contact.fullName.toLowerCase().includes(q.toLowerCase()),
      )

      this.chatsContacts = filteredContacts
      this.contacts = [...filteredContacts] // Podríamos tener contactos adicionales
      this.profileUser = userData

      return { chatsContacts: this.chatsContacts, contacts: this.contacts }
    },

    async getChat(userId) {
      // Buscamos el contacto correspondiente
      const contact = this.chatsContacts.find(c => c.id === parseInt(userId))

      if (contact) {
        // Simulamos la respuesta del API
        this.activeChat = {
          contact,
          chat: {
            id: contact.chat.id,
            userId: contact.id,
            unseenMsgs: contact.chat.unseenMsgs,
            messages: chatMessagesData[userId] || [],
          },
        }
      }

      return this.activeChat
    },

    async sendMsg(message) {
      const senderId = this.profileUser?.id

      // Creamos un nuevo mensaje
      const msg = {
        message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        senderId,
        feedback: {
          isSent: true,
          isDelivered: true,
          isRead: false,
        },
      }

      if (!this.activeChat.chat.id) {
        // Simular creación de nuevo chat
        const chatId = Date.now()

        const chat = {
          id: chatId,
          messages: [msg],
          unseenMsgs: 0,
          userId: this.activeChat.contact.id,
        }

        this.chatsContacts.push({
          ...this.activeChat.contact,
          chat: {
            id: chatId,
            lastMessage: msg,
            unseenMsgs: 0,
          },
        })

        this.activeChat.chat = chat

        return { msg, chat }
      }

      // Añadir mensaje al chat existente
      this.activeChat.chat.messages.push(msg)

      // Actualizar último mensaje
      const contact = this.chatsContacts.find(c => {
        if (this.activeChat)
          return c.id === this.activeChat.contact.id

        return false
      })

      if (contact) {
        contact.chat.lastMessage = msg
      }

      // Simular respuesta automática después de 1 segundo
      setTimeout(() => {
        const autoReply = {
          message: '¡Gracias por tu mensaje! Te responderé pronto.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          senderId: this.activeChat.contact.id,
        }

        this.activeChat.chat.messages.push(autoReply)

        if (contact) {
          contact.chat.lastMessage = autoReply
        }
      }, 1000)

      return { msg }
    },
  },
})
