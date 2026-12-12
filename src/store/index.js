import { createStore } from 'vuex'

export default createStore({
  state: {
    posts: [],
    user: null
  },
  getters: {
    allPosts(state) {
      return state.posts;
    },
    isLoggedIn: (state) => Boolean(state.user),
    currentUser: (state) => state.user
  },
  mutations: {
    setPosts(state, posts) {
      state.posts = posts.map(post => ({
        ...post,
        likes: post.likes || 0
      }));
    },
    likePost(state, index) {
      if (state.posts[index]) {
        state.posts[index].likes++;
      }
    },
    setUser(state, user) {
      state.user = user;
    }
  },
  actions: {
    likePost({ commit }, index) {
      commit('likePost', index);
    },

    async signup({ commit }, payload) {
      const response = await fetch('http://localhost:3000/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      commit('setUser', data);
    },

    async login({ commit }, payload) {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      commit('setUser', data.user || data);
    },

    async checkAuth({ state, commit }) {
      try {
        const response = await fetch('http://localhost:3000/auth/authenticate', {
          credentials: 'include'
        });
        if (!response.ok) {
          commit('setUser', null);
          return false;
        }
        const data = await response.json();
        if (data.authenticated) {
          const existing = state.user && typeof state.user === 'object' ? state.user : {};
          commit('setUser', data.user || { ...existing, authenticated: true });
          return true;
        }
        commit('setUser', null);
        return false;
      } catch {
        commit('setUser', null);
        return false;
      }
    },
    async fetchPostById(_, id) {
      const response = await fetch(`http://localhost:3000/posts/${id}`, {
      credentials: 'include'
      });
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      return data;
    }
  }
})