export const COOKIE_MAX_AGE_1_YEAR = 365 * 24 * 60 * 60

export const PERMISOS = [
  // {
  //   name: 'Dashboard',
  //   permisos: [{
  //     name: 'Listar',
  //     permiso: 'all',
  //   }],
  // },
  {
    name: 'Perfil',
    permisos: [{
      name: 'Listar',
      permiso: 'view_profile',
    }],
  },
  {
    name: 'Roles y Permisos',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_role',
      },
      {
        name: 'Registrar',
        permiso: 'create_role',
      },
      {
        name: 'Editar',
        permiso: 'edit_role',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_role',
      },
    ],
  },
  {
    name: 'Usuarios',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_user',
      },
      {
        name: 'Registrar',
        permiso: 'create_user',
      },
      {
        name: 'Editar',
        permiso: 'edit_user',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_user',
      },
    ],
  },
  {
    name: 'Compañia',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_company',
      },
      {
        name: 'Registrar',
        permiso: 'create_company',
      },
      {
        name: 'Editar',
        permiso: 'edit_company',
      },
    ],
  },
  {
    name: 'Sucursales',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_branch',
      },
      {
        name: 'Registrar',
        permiso: 'create_branch',
      },
      {
        name: 'Editar',
        permiso: 'edit_branch',
      },
    ],
  },
  {
    name: 'Especialidades',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_specialty',
      },
      {
        name: 'Registrar',
        permiso: 'create_specialty',
      },
      {
        name: 'Editar',
        permiso: 'edit_specialty',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_specialty',
      },
    ],
  },
  {
    name: 'Servicios',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_services',
      },
      {
        name: 'Registrar',
        permiso: 'create_services',
      },
      {
        name: 'Editar',
        permiso: 'edit_services',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_services',
      },
    ],
  },
  {
    name: 'Concepto de Servicio',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_service_concepts',
      },
      {
        name: 'Registrar',
        permiso: 'create_service_concepts',
      },
      {
        name: 'Editar',
        permiso: 'edit_service_concepts',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_service_concepts',
      },
    ],
  },
  {
    name: 'APB y Convenios',
    permisos: [
      {
        name: 'Listar APB',
        permiso: 'view_apb',
      },
      {
        name: 'Registrar APB',
        permiso: 'create_apb',
      },
      {
        name: 'Editar APB',
        permiso: 'edit_apb',
      },
      {
        name: 'Eliminar APB',
        permiso: 'delete_apb',
      },
      {
        name: 'Listar Convenios',
        permiso: 'view_contratos',
      },
      {
        name: 'Registrar Convenios',
        permiso: 'create_contratos',
      },
      {
        name: 'Eliminar Convenios',
        permiso: 'delete_contratos',
      },
    ],
  },
  {
    name: 'Siau - sancionados',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_sanctioned',
      },
      {
        name: 'Registrar',
        permiso: 'create_sanctioned',
      },
      {
        name: 'Editar',
        permiso: 'edit_sanctioned',
      },
      {
        name: 'Eliminar',
        permiso: 'delete_sanctioned',
      },
      {
        name: 'Enviar recordatorios',
        permiso: 'send_reminders',
      },
    ],
  },
  {
    name: 'Siau - parametros',
    permisos: [
      {
        name: 'Crear capacitación',
        permiso: 'view_siau_parameter',
      },
    ],
  },
  {
    name: 'Siau - reportes',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_siau_report',
      },
    ],
  },
  {
    name: 'PQRS',
    permisos: [
      {
        name: 'Listar',
        permiso: 'view_comic_soon',
      },
    ],
  },
]