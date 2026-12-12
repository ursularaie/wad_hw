<template>
  <header class="header">
    <nav class="nav-bar">
      <ul class="nav-links">
        <template v-if="isAuthenticated">
          <li><router-link to="/" class="nav-link">Home</router-link></li>
          <li id="button_separator">|</li>
          <li><router-link to="/addpost" class="nav-link">Add Post</router-link></li>
          <li id="button_separator">|</li>
          <li><router-link to="/contacts" class="nav-link">Contacts</router-link></li>
        </template>

        <template v-else>
          <li><router-link to="/login" class="nav-link">Login</router-link></li>
          <li id="button_separator">|</li>
          <li><router-link to="/signup" class="nav-link">Signup</router-link></li>
          <li id="button_separator">|</li>
          <li><router-link to="/contacts" class="nav-link">Contacts</router-link></li>
        </template>
      </ul>
    </nav>

    <div v-if="isAuthenticated" class="profile-container" @click="toggleDropdown">
      <img src="../assets/images/account.png" alt="profile" class="avatar" id="avatar-button">
      <div id="dropdown-menu" class="dropdown-menu" :class="{ hidden: isDropdownHidden }">
        <p class="dropdown-name">{{ currentUser?.username || currentUser?.accountName || 'User' }}</p>
        <p class="dropdown-email">{{ currentUser?.email || '' }}</p>
        <a href="#" @click.prevent="handleLogout" class="dropdown-logout">Logout</a>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'AppHeader',
  data() {
    return {
      isDropdownHidden: true
    }
  },
  computed: {
    currentUser() {
      return this.$store?.state?.user;
    },
    isAuthenticated() {
      return Boolean(this.$store?.state?.user);
    }
  },
  methods: {
    toggleDropdown() {
      this.isDropdownHidden = !this.isDropdownHidden;
    },
    async handleLogout() {
      try {
      await fetch('http://localhost:3000/auth/logout', {
        credentials: 'include'
      });
      } finally {
      this.$store?.commit('setUser', null);
      this.$router.push('/login');
      }
    }
  }  
};
</script>