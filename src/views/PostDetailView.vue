<template>
  <main class="container addpost-page">
    <section class="post-card">
      <h3>Post Details</h3>

      <form @submit.prevent="handleUpdate" class="login-form">
        <div class="field-group">
          <textarea v-model="body" placeholder="Change your post..." rows="4" required></textarea>
        </div>

        <p v-if="errorMessage" style="color: #d9534f; font-size: 13px;">
          {{ errorMessage }}
        </p>

        <div class="button-row">
          <button type="submit" class="submit-button">Update</button>
          <button type="button" @click="handleDelete" class="submit-button">Delete</button>
        </div>
      </form>
    </section>
  </main>
</template>

<script>
export default {
  name: 'PostDetailView',
  data() {
    return {
      body: '',
      errorMessage: ''
    }
  },
  async mounted() {
    await this.fetchPost();
  },
  methods: {
    async fetchPost() {
      this.errorMessage = '';
      try {
        const post = await this.$store.dispatch('fetchPostById', this.$route.params.id);
        this.body = post.posttext ?? post.body ?? '';
      } catch (err) {
        this.errorMessage = err.message || 'Could not load post';
      }
    },
    async handleUpdate() {
      this.errorMessage = '';
      try {
        await this.$store.dispatch('updatePost', {
          id: this.$route.params.id,
          body: this.body.trim()
        });
        this.$router.push('/');
      } catch (err) {
        this.errorMessage = err.message || 'Could not update post';
      }
    },
    async handleDelete() {
      this.errorMessage = '';
      try {
        await this.$store.dispatch('deletePost', this.$route.params.id);
        this.$router.push('/');
      } catch (err) {
        this.errorMessage = err.message || 'Could not delete post';
      }
    }
  }
}
</script>