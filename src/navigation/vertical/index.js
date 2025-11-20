export default [
  {
    title: 'Dashboard',
    to: { name: 'dashboard' },
    icon: { icon: 'ri-home-2-line' },
    permission: 'all', // Siempre será visible para cualquier usuario
  },
  {
    title: 'Chat',
    to: { name: 'chat' },
    icon: { icon: 'ri-message-3-line' },
    permission: 'all', // Siempre será visible para cualquier usuario
  },
  {
    title: 'Drive',
    to: { name: 'drive' },
    icon: { icon: 'ri-archive-line' },
    permission: 'all', // Siempre será visible para cualquier usuario
  },

  // {
  //   title: 'Consola',
  //   to: { name: 'consola' },
  //   icon: { icon: 'ri-terminal-box-fill' },
  //   permission: 'all', // Necesita este permiso para acceder
  // },
  {
    title: 'Configuracion',
    icon: { icon: 'ri-settings-3-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Roles y Permisos',
        to: { name: 'rolesPermisos' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_role', // Necesita este permiso para acceder
      },
      {
        title: 'Usuarios',
        to: { name: 'users' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_user', // Necesita este permiso para acceder
      },
      {
        title: 'SQL',
        to: { name: 'sql' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'all', // Necesita este permiso para acceder
      },
      {
        title: 'Compañia',
        to: { name: 'company' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_company', // Necesita este permiso para acceder
      },
      {
        title: 'Sucursales',
        to: { name: 'sucursales' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_branch', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Chat Config',
    icon: { icon: 'ri-chat-settings-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Etiquetas',
        to: { name: 'etiquetas' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
      {
        title: 'Respuestas Rápidas',
        to: { name: 'respuestasRapidas' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_quick_answers', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Bot Config',
    icon: { icon: 'ri-robot-2-fill' },
    children: [ // 🔹 El padre "configuración en este caso, solo se mostrará si alguno de sus hijos esta activo para el usuario"
      {
        title: 'Bots',
        to: { name: 'bots' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_bot', // Necesita este permiso para acceder
      },
      {
        title: 'Respuestas',
        to: { name: 'respuestasBot' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
      {
        title: 'Acciones',
        to: { name: 'accionesBot' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_bot_actions', // Necesita este permiso para acceder
      },
      {
        title: 'Horarios',
        to: { name: 'horariosBot' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_bot_schedule', // Necesita este permiso para acceder
      },
      {
        title: 'Estados',
        to: { name: 'statusBot' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_label', // Necesita este permiso para acceder
      },
    ],
  },
  {
    title: 'Documentación',
    icon: { icon: 'ri-article-line' },
    children: [
      {
        title: 'Versiones',
        to: { name: 'versiones' },
        icon: { icon: 'ri-circle-fill' },
        permission: 'view_versions', 
      },
    ],
  },
]
