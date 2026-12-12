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
    },
    addPost(state, post) {
      state.posts.unshift({
        ...post,
        likes: post.likes || 0
      });
    },
    updatePost(state, updatedPost) {
      const index = state.posts.findIndex(p => String(p.id) === String(updatedPost.id));
      if (index !== -1) {
        state.posts[index] = {
          ...state.posts[index],
          ...updatedPost,
          likes: updatedPost.likes ?? state.posts[index].likes ?? 0
        };
      }
    },
    deletePost(state, postId) {
      state.posts = state.posts.filter(p => String(p.id) !== String(postId));
    }
  },
  actions: {
    likePost({ commit }, index) {
      commit('likePost', index);
    },

    async addPost({ commit, state }, { body }) {
      if (!body) {
        throw new Error('Post body cannot be empty');
      }
      const username = typeof state.user === 'string'
        ? state.user
        : state.user?.username || state.user?.accountname || state.user?.accountName;
      if (!username) {
        throw new Error('You must be logged in to create a post');
      }
      console.log('state.user:', state.user);

      const response = await fetch('http://localhost:3000/posts/newpost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          body,
          username
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not add post');
      }

      commit('addPost', data);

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
        const username =
          data.username ||
          data.user?.username ||
          data.user?.accountName ||
          null;
        if (data.authenticated && username) {
          commit('setUser', {
            username,
            user_id: data.user_id ?? null
          });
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
    },
    async updatePost({ commit, state }, { id, body }) {
      if (!body) {
        throw new Error('Post body cannot be empty');
      }

      const username = typeof state.user === 'string'
        ? state.user
        : state.user?.username || state.user?.accountname || state.user?.accountName;

      if (!username) {
        throw new Error('You must be logged in to update a post');
      }

      const response = await fetch(`http://localhost:3000/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ body })
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.error || 'Could not update post');
      }

      commit('updatePost', {
        ...(typeof data === 'object' && !Array.isArray(data) ? data : {}),
        id,
        posttext: data.posttext ?? body,
        body
      });
    },
    async deletePost({ commit }, id) {
      const response = await fetch(`http://localhost:3000/posts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.error || 'Could not delete post');
      }

      commit('deletePost', id);
    }
  }
})