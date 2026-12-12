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
    resetLikes(state) {
      state.posts.forEach(post => {
        post.likes = 0;
      });
    },
    setUser(state, user) {
      state.user = user;
    }
  },
 actions: {
    async fetchPosts({ commit }) {
      try {
        const response = await fetch('http://localhost:3000/posts');
        const data = await response.json();
        // Access the "Posts" array from your JSON structure
        commit('setPosts', data.Posts);
      } catch (error) {
        console.error('Failed to load posts:', error);
      }
    },
    likePost({ commit }, index) {
      commit('likePost', index);
    },
    resetLikes({ commit }) {
      commit('resetLikes');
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

      commit('setUser', data);
    },

    async checkAuth({ commit }) {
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
        commit('setUser', data.user || { authenticated: true });
        return true;
      }
      commit('setUser', null);
      return false;
    }   catch {
    commit('setUser', null);
    return false;
  }
}

  }
})