<template>
  <main class="container home-page">
    <div id="main_content">
      <div id="leftside_column"></div>

      <div class="center-column">

        <div class="logout-container" style="text-align: center; margin: 16px 0;">
          <button class="submit-button" @click="handleLogout">Logout</button>
        </div>

        <div id="posts">
          <div
            class="post"
            v-for="(post, index) in posts"
            :key="post.id || index"
            @click="openPost(post.id)"
            style="cursor: pointer;"
            >

            <div class="post_header">
              <span class="username">{{ post.accountName }}</span>
            </div>

            <p v-html="post.posttext"></p>
            <div class="like_button_div">
              <button class="like_button" @click="likePost(index)">
                <img src="../assets/images/thumbs-up.png" alt="Like" class="like_icon" />
              </button>
            </div>
            <div class="post_footer">
              <span>Likes: {{ post.likes || 0 }}</span>
              <p>{{ formatDate(post.postdate) }}</p>
            </div>
          </div>
        </div>

        <div class="post-actions" style="display: flex; justify-content: center; gap: 16px; margin: 16px 0;">
          <button class="submit-button" @click="goToAddPost">Add post</button>
          <button class="submit-button" @click="handleDeleteAll">Delete all</button>
        </div>

      </div>

      <div id="rightside_column"></div>
    </div>
  </main>
</template>

<script>
export default {
  name: 'MainView',
  computed: {
    posts() {
      return this.$store.getters.allPosts;
    }
  },
  methods: {
    likePost(index) {
      this.$store.dispatch('likePost', index);
    },
    async handleLogout() {
      try {
        await fetch('http://localhost:3000/auth/logout', {
          method: 'GET',
          credentials: 'include'
        });
      } finally {
        this.$router.push('/login');
      }
    },
    fetchPosts() {
      fetch(`http://localhost:3000/posts/`)
        .then((response) => response.json())
        .then((data) => {
          const postList = Array.isArray(data) ? data : data.Posts;
          this.$store.commit('setPosts', postList || []);
        })
        .catch((err) => console.log(err.message));
    },
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return dateString;

      // Uses UTC so 2026-12-10T22:00:00.000Z stays 2026-12-10
      return date.toLocaleDateString('en-CA', { timeZone: 'UTC' });
    },
    goToAddPost() {
      this.$router.push('/addpost');
    },
    async handleDeleteAll() {
      console.log('delete all clicked');
      try {
        const response = await fetch('http://localhost:3000/posts', {
          method: 'DELETE',
          credentials: 'include'
        });
        if (!response.ok) {
          throw new Error(`Failed to delete posts (${response.status})`);
        }
        this.$store.commit('setPosts', []);
      } catch (err) {
        console.error('Error deleting all posts:', err.message);
      }
    },
    openPost(id) {
      if (id) {
        this.$router.push(`/posts/${id}`);
      }
    },
  },

  mounted() {
    // call fetchPosts() when this element (AllPosts) mounts 
    this.fetchPosts();
    console.log("mounted");
  }
}
</script>