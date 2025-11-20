import { setupLayouts } from 'virtual:generated-layouts'
import { createRouter, createWebHistory } from 'vue-router/auto'
import { setupGuards } from './guards'


function recursiveLayouts(route) {
  if (route.children) {
    for (let i = 0; i < route.children.length; i++)
      route.children[i] = recursiveLayouts(route.children[i])
    
    return route
  }
  
  return setupLayouts([route])[0]
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash)
      return { el: to.hash, behavior: 'smooth', top: 60 }
    
    return { top: 0 }
  },
  extendRoutes: pages => [
    ...[{
      path: '/',
      name: 'index',
      redirect: to => {
        // TODO: Get type from backend
        const userData = localStorage.getItem('user')
        if (userData)  
          return { name: 'dashboard' }
        
        return { name: 'login', query: to.query }
      },
    }],
    ...[...pages, ...[
      {
        path: '/Dashboard',
        name: 'Dashboard',
        component: () => import('@/pages/dashboard/index.vue'),

        // meta: {
        //   not_authenticated: false,
        // }
      },
      {
        path: '/profile',
        name: 'perfil',
        component: () => import('@/pages/perfil/profile.vue'),
        meta: { permission: 'view_profile' }, // Agregar permiso
      },

      // {
      //   path: '/consola',
      //   name: 'consola',
      //   component: () => import('@/pages/console/index.vue'),
      //   meta: { permission: 'all' } // Agregar permiso
      //   },
      {
        path: '/sql',
        name: 'sql',
        component: () => import('@/pages/ConsoleSQL/index.vue'),
        meta: { permission: 'all' }, // Actualizado el permiso
      },
      {
        path: '/roles-permisos',
        name: 'rolesPermisos',
        component: () => import('@/pages/Permission/roles-permisos.vue'),
        meta: { permission: 'view_role' }, // Agregar permiso
      },
      {
        path: '/compañia',
        name: 'compañia',
        component: () => import('@/pages/company/index.vue'),
        meta: { permission: 'view_company' }, // Agregar permiso
      },
      {
        path: '/sucursales',
        name: 'sucursales',
        component: () => import('@/pages/branch/index.vue'),
        meta: { permission: 'view_branch' }, // Agregar permiso
      },
      {
        path: '/etiquetas',
        name: 'etiquetas',
        component: () => import('@/pages/labels/index.vue'),
        meta: { permission: 'view_label' }, // Agregar permiso
      },
      {
        path: '/bot',
        name: 'bots',
        component: () => import('@/pages/Bot/Created/index.vue'),
        meta: { permission: 'view_bot_created' }, // Agregar permiso
      },
      {
        path: '/bot/acciones',
        name: 'accionesBot',
        component: () => import('@/pages/Bot/Actions/index.vue'),
        meta: { permission: 'view_bot_actions' }, // Agregar permiso
      },
      {
        path: '/bot/respuestas',
        name: 'respuestasBot',
        component: () => import('@/pages/Bot/Answers/Index.vue'),
        meta: { permission: 'view_bot_answers' }, // Agregar permiso
      },
      {
        path: '/bot/horarios',
        name: 'horariosBot',
        component: () => import('@/pages/Bot/Schedule/index.vue'),
        meta: { permission: 'view_bot_schedule' }, // Agregar permiso
      },
      {
        path: '/bot/status',
        name: 'statusBot',
        component: () => import('@/pages/status/newIndex.vue'),
        meta: { permission: 'view_bot_status' }, // Agregar permiso
      },
      {
        path: '/users',
        name: 'users',
        component: () => import('@/pages/Permission/new_user.vue'),
        meta: { permission: 'view_user' }, // Agregar permiso
      },
      {
        path: '/chat',
        name: 'chat',
        component: () => import('@/pages/chat/chat.vue'),
        meta: { permission: 'view_user' }, // Agregar permiso
      },
      {
        path: '/qr-code',
        name: 'qr',
        component: () => import('@/pages/chat/qr.vue'),
        meta: { permission: 'view_user' }, // Agregar permiso
      },
      {
        path: '/drive',
        name: 'drive',
        component: () => import('@/pages/library/index.vue'),
        meta: { permission: 'view_library' }, // Agregar permiso
      },
      {
        path: '/respuestas-rapidas',
        name: 'respuestasRapidas',
        component: () => import('@/pages/quickAnswers/index.vue'),
        meta: { permission: 'view_quick_answers' }, // Agregar permiso
      },
      {
        path: '/versiones',
        name: 'versiones',
        component: () => import('@/pages/versions/versiones.vue'),
        meta: { permission: 'view_versions' }, // Agregar permiso
      },
      {
        path: '/help',
        name: 'help',
        component: () => import('@/pages/versions/index.vue'),
        meta: {
          layout: 'blank',
          public: true,
        }
      }
    ]].map(route => recursiveLayouts(route)),
  ],
})

setupGuards(router)
export { router }
export default function (app) {
  app.use(router)
}
