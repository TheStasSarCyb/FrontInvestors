import { createRouter, createWebHistory } from 'vue-router'
import Registration from '@/components/Registration.vue'
import MainScreen from '@/components/MainScreen.vue'
import News from '@/components/News.vue'
import Profile from '@/components/Profile.vue'
import Projects from '@/components/Projects.vue'
import Support from '@/components/Support.vue'
import Login from '@/components/Login.vue'
import { name } from 'file-loader'

const routes = [
  { path: '/',
    name: 'Registration', 
    component: () => import('@/components/Registration.vue')},
  { path: '/login',
    name: 'Login',
    component: () => import('@/components/Login.vue') },
  { path: '/main',
    name: 'MainScreen',
    component: () => import('@/components/MainScreen.vue'),
    meta: { requiresAuth: true } },
  { path: '/news',
    name: 'News',
    component: () => import('@/components/News.vue'), 
    meta: { requiresAuth: true }},
  { path: '/projects', 
    name: 'Projects',
    component: () => import('@/components/Projects.vue'), 
    meta: { requiresAuth: true }},
  { path: '/profile', 
    name: 'Profile',
    component: () => import('@/components/Profile.vue'),
    meta: { requiresAuth: true } },
  { path: '/support',
    name: 'Support',
    component: () => import('@/components/Support.vue'),
    meta: { requiresAuth: true }},
  // Добавляем маршрут по умолчанию В КОНЕЦ
  { path: '/:pathMatch(.*)*', name: 'NotFound', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const publicPages = ['/', '/login'];
  const authRequired = !publicPages.includes(to.path);


  // Проверяем, существует ли маршрут
  if (to.name === 'NotFound' && to.path !== '/') {
    return next('/');
  }
  
  // Проверяем авторизацию
  //...
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const guestOnly = to.matched.some(record => record.meta.guestOnly);
  
  try { async ()=> {
      // Проверяем аутентификацию
      const response = await authService.getCurrentUser();
      const user = response.data;
      
      // Сохраняем базовую информацию о пользователе
      localStorage.setItem('user', JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance
      }));
      
      if (requiresAuth && !user) {
        next({ path: '/login', query: { redirect: to.fullPath } });
        return;
      }
      
      if (guestOnly && user) {
        next('/');
        return;
      }
      
      next();
    }
  } catch (error) {
    if (requiresAuth) {
      next({ path: '/login', query: { redirect: to.fullPath } });
    } else {
      next();
    }
  }
  
  next();
});

export default router