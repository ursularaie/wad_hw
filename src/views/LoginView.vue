<template>
  <main class="container login-page">
    <section class="login-card">
      <h2>Welcome to PostIt</h2>
      <h3>Log in</h3>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="field-group">
          <input type="email" v-model="email" placeholder="Email" required>
        </div>
        <div class="field-group">
          <input type="password" v-model="password" placeholder="Password" required>
        </div>

        <p v-if="errorMessage" style="color: #d9534f; font-size: 13px;">
          {{ errorMessage }}
        </p>

        <div class="button-row">
          <button type="submit" class="submit-button">Login</button>
          <button type="button" class="submit-button" @click="$router.push('/signup')">
            Signup
          </button>
        </div>
      </form>
    </section>
  </main>
</template>

<script>
export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      errorMessage: ''
    }
  },
  methods: {
  async handleLogin() {
    this.loginErrors = [];
    try {
      await this.$store.dispatch('login', {
        email: this.email.trim(),
        password: this.password
      });
      this.$router.push('/');
    } catch (err) {
      this.errorMessage = err.message;
    }
  }
}
}
</script>