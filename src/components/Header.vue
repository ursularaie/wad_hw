<template>
  <header class="header">
    <nav class="nav-bar">
      <ul class="nav-links">
        <template v-if="isAuthenticated">
          <li><router-link to="/" class="nav-link">Home</router-link></li>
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
        <p class="dropdown-name">John Doe</p>
        <p class="dropdown-email">john.doe@ut.ee</p>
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
    isAuthenticated() {
      return Boolean(this.$store?.state?.token || localStorage.getItem('token'));
    }
  },
  methods: {
    toggleDropdown() {
      this.isDropdownHidden = !this.isDropdownHidden;
    },
    handleLogout() {
      this.isDropdownHidden = true;
      localStorage.removeItem('token');
      if (this.$store?.commit) {
        this.$store.commit('logout');
      }
      this.$router.push('/login');
    }
  }
}
</script>