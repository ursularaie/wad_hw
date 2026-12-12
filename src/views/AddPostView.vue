<template>
  <main class="container addpost-page">
    <section class="post-card">
      <h2>Welcome to PostIt</h2>
      <h3>Add your post</h3>

      <form @submit.prevent="handleAddPost" class="login-form">
        <div class="field-group">
          <textarea v-model="body" placeholder="Post body" rows="4" required></textarea>
        </div>

        <p v-if="errorMessage" style="color: #d9534f; font-size: 13px;">
          {{ errorMessage }}
        </p>

        <button type="submit" class="submit-button">Add</button>
      </form>
    </section>
  </main>
</template>

<script>
export default {
  name: 'AddPostView',
  data() {
    return {
      body: '',
      errorMessage: ''
    }
  },
  async mounted() {
    if (!this.$store.getters.isLoggedIn) {
      await this.$store.dispatch('checkAuth');
    }
  },
  methods: {
    async handleAddPost() {
      this.errorMessage = '';
      try {
        await this.$store.dispatch('addPost', {
          body: this.body.trim()
        });
        this.$router.push('/');
      } catch (err) {
        this.errorMessage = err.message || 'Could not add post';
      }
    }
  }
}
</script>