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
    meta: { requiresAuth: true, pageClass: 'addpost-page' }
  },
  {
    path: '/posts/:id',
    name: 'postDetail',
    component: PostDetailView,
    meta: { requiresAuth: true, pageClass: 'addpost-page' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Queries the Express backend (/auth/authenticate) to verify the httpOnly JWT cookie.
// Client-side JS cannot read httpOnly cookies directly, and `credentials: 'include'` is
// required so the browser sends cross-origin cookies (localhost:8080 -> localhost:3000).
// Returns `true` only when the HTTP status is 2xx and JSON reports `authenticated: true`;
// returns `false` on non-OK responses, invalid/missing cookies, or network errors so
// `router.beforeEach` fails closed and redirects unauthenticated users to /login.
async function checkAuth() {
  try {
    const response = await fetch('http://localhost:3000/auth/authenticate', {
      credentials: 'include'
    })
    if (!response.ok) return false
    const data = await response.json()
    return Boolean(data.authenticated)
  } catch {
    return false
  }
} //Checks `/auth/authenticate` 
// with `credentials: 'include'` to VERIFY the httpOnly JWT cookie, returning `true` 
// ONLY when authenticated and `false` otherwise so `router.beforeEach` fails closed.

// runs before every route change, can pass, redirect or block user
router.beforeEach(async(to, from, next) => {
  const isAuthenticated = await checkAuth();
  //Verifies auth status via checkAuth() before navigation, redirecting guests to /login and signed-in users away from auth pages

  if (isAuthenticated) {
    if (!store.state.user) {
      store.commit('setUser', { authenticated: true })
    }
  } else {
    store.commit('setUser', null)
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if ((to.path === '/login' || to.path === '/signup') && isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router