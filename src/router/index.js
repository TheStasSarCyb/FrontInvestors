import { createRouter, createWebHistory } from 'vue-router'
import authService from '@/services/authService'
import { store, setLoading } from '../store/loading'

const routes = [
  { 
    path: '/registration', 
    name: 'Registration', 
    component: () => import('@/components/Users/Registration.vue'),
    meta: { guestOnly: true } 
  },
  { 
    path: '/login', 
    name: 'Login', 
    component: () => import('@/components/Users/Login.vue'), 
    meta: { guestOnly: true } 
  },
  { 
    path: '/main', 
    name: 'MainScreen', 
    component: () => import('@/components/Users/MainScreen.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/', 
    name: 'News', 
    component: () => import('@/components/Users/News.vue'), 
  },
  { 
    path: '/projects', 
    name: 'Projects', 
    component: () => import('@/components/Users/Projects.vue'), 
  },
  { 
    path: '/profile', 
    name: 'Profile', 
    component: () => import('@/components/Users/Profile.vue'), 
    meta: { requiresAuth: true } 
  },
  { 
    path: '/support', 
    name: 'Support', 
    component: () => import('@/components/Users/Support.vue'), 
  },
  {
    path: '/adminlogin',
    name: 'AdminLogin',
    component: () => import('@/components/Admin/AdminLogin.vue'),
    meta: { adminGuestOnly: true }
  },
  {
    path: '/admindashboard',
    name: 'AdminDashboard',
    component: () => import('@/components/Admin/AdminDashboard.vue'),
    meta: { requiresAdmin: true }
  },
  // Обязательно в конце
  { path: '/:pathMatch(.*)*', name: 'NotFound', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const guestOnly = to.matched.some(record => record.meta.guestOnly)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
  const adminGuestOnly = to.matched.some(record => record.meta.adminGuestOnly)

  const user = JSON.parse(localStorage.getItem('user'))
  const adminToken = localStorage.getItem('admin_token')

  // ---------- Проверка обычных пользователей ----------
  if (requiresAuth && !user) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (guestOnly && user) {
    return next('/main')
  }

  if (requiresAuth && user) {
    try {
      setLoading(true)
      const response = await authService.getCurrentUser()
      const serverUser = response.data

      localStorage.setItem(
        'user',
        JSON.stringify({
          id: serverUser.id,
          name: serverUser.name,
          email: serverUser.email,
          balance: serverUser.balance
        })
      )

      setLoading(false)
    } catch (error) {
      localStorage.removeItem('user')
      setLoading(false)
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
  }

  // ---------- Проверка админки ----------
  if (requiresAdmin && !adminToken) {
    return next({ path: '/admindashboard', query: { redirect: to.fullPath } })
  }

  if (adminGuestOnly && adminToken) {
    return next('/admindashboard')
  }

  setLoading(false)
  next()
})

export default router
