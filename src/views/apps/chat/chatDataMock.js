// src/views/apps/chat/chatDataMock.js
export const chatContactsData = [
  {
    id: 1,
    fullName: 'María López',
    role: 'Desarrolladora Frontend',
    about: 'Me encanta Vue y el desarrollo web moderno.',
    avatar: '/images/avatars/avatar-1.webp',
    status: 'online',
    chat: {
      id: 1,
      unseenMsgs: 0,
      lastMessage: {
        message: '¿Cómo va el nuevo proyecto?',
        time: new Date(), // Fecha actual
      },
    },
  },
  {
    id: 2,
    fullName: 'Carlos Sánchez',
    role: 'Diseñador UX/UI',
    about: 'Diseñador de experiencias digitales',
    avatar: '/images/avatars/avatar-2.webp',
    status: 'busy',
    chat: {
      id: 2,
      unseenMsgs: 3,
      lastMessage: {
        message: 'Te envié los mockups para revisión',
        time: new Date(Date.now() - 86400000), // Ayer (un día atrás)
      },
    },
  },
  {
    id: 3,
    fullName: 'Ana Martínez',
    role: 'Product Manager',
    about: 'Coordinando equipos y proyectos',
    avatar: '/images/avatars/avatar-5.webp',
    status: 'offline',
    chat: {
      id: 3,
      unseenMsgs: 1,
      lastMessage: {
        message: 'Necesitamos actualizar el roadmap',
        time: new Date(Date.now() - 86400000 * 3), // Tres días atrás
      },
    },
  },
]

export const chatMessagesData = {
  1: [
    {
      message: 'Hola María, ¿cómo estás?',
      time: new Date(Date.now() - 3600000),
      senderId: 'user',
      feedback: {
        isSent: true,
        isDelivered: true,
        isRead: true,
      },
    },
    {
      message: '¡Hola! Todo bien, trabajando en el nuevo componente',
      time: new Date(Date.now() - 3500000),
      senderId: 1,
    },
    {
      message: '¿Cómo va el nuevo proyecto?',
      time: new Date(),
      senderId: 'user',
      feedback: {
        isSent: true,
        isDelivered: true,
        isRead: false,
      },
    },
  ],
  2: [
    {
      message: 'Carlos, necesito los diseños para mañana',
      time: new Date(Date.now() - 86400000),
      senderId: 'user',
      feedback: {
        isSent: true,
        isDelivered: true,
        isRead: true,
      },
    },
    {
      message: 'Claro, estoy terminando los últimos detalles',
      time: new Date(Date.now() - 80000000),
      senderId: 2,
    },
    {
      message: 'Te envié los mockups para revisión',
      time: new Date(Date.now() - 50000000),
      senderId: 2,
    },
  ],
  3: [
    {
      message: 'Ana, ¿podemos reunirnos esta semana?',
      time: new Date(Date.now() - 86400000 * 3),
      senderId: 'user',
      feedback: {
        isSent: true,
        isDelivered: true,
        isRead: true,
      },
    },
    {
      message: 'Sí, ¿qué tal el miércoles a las 11?',
      time: new Date(Date.now() - 86400000 * 2),
      senderId: 3,
    },
    {
      message: 'Necesitamos actualizar el roadmap',
      time: new Date(Date.now() - 86400000),
      senderId: 3,
    },
  ],
}

export const userData = {
  id: 'user',
  fullName: 'Usuario Actual',
  role: 'Desarrollador Full Stack',
  about: 'Trabajando en aplicaciones Vue y Node.js',
  avatar: '/images/avatars/avatar-3.webp',
  status: 'online',
}
