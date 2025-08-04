<template>
  <div id="app">
    <!-- Navbar отображается только НЕ на странице регистрации -->
    <Navbar v-if="$route.path !== '/' && $route.path !== '/login'" />
    
    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<script>
import Navbar from './components/Navbar.vue'

export default {
  components: {
    Navbar
  }
}
</script>

<style>
#app {
  font-family: 'Arial', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: white;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
}

.content {
  min-height: calc(100vh - 80px); /* Учитываем высоту Navbar */
}
</style>