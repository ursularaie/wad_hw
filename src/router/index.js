import { createRouter, createWebHistory } from 'vue-router'
import MainView from '../views/MainView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import ContactsView from '../views/ContactsView.vue'
import AddPostView from '../views/AddPostView.vue'
import PostDetailView from '../views/PostDetailView.vue'
import store from '../store'

const routes = [
  {
    path: '/',
    name: 'Main',
    component: MainView,
    meta: { requiresAuth: true, pageClass: 'home-page' }
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { pageClass: 'login-page' }
  },
  {
    path: '/signup',
    name: 'Signup',
    component: SignupView,
    meta: { pageClass: 'login-page' }
  },
  {
    path: '/contacts',
    name: 'contacts',
    component: ContactsView,
    meta: { pageClass: 'login-page' }
  },
  {
    path: '/addpost',
    name: 'addpost',
    component: AddPostView,
    meta: { requiresAuth: true, pageClass: 'post-page' }
  },
  {
    path: '/posts/:id',
    name: 'postDetail',
    component: PostDetailView,
    meta: { requiresAuth: true, pageClass: 'post-page' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// runs before every route change, can pass, redirect or block user
router.beforeEach((to, from, next) => {
  const isAuthenticated = Boolean(store.state.token || localStorage.getItem('token'))

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if ((to.path === '/login' || to.path === '/signup') && isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router