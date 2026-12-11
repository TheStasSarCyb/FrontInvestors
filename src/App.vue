<template>
  <div id="app">
    <LoadingSpinner v-if="store.isLoading"/>
    <!-- Navbar отображается только НЕ на странице регистрации -->
    <Navbar v-if="$route.path !== '/registration' && $route.path !== '/login' && $route.path !== '/adminlogin' && $route.path !== '/admindashboard' && $route.path !== '/forgotPass'" />
    
    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<script>
import Navbar from './components/Users/Navbar.vue'
import LoadingSpinner from './components/Users/LoadingSpinner.vue'
import { store } from './store/loading';

export default {
  components: {
    LoadingSpinner,
    Navbar
  },
  data(){
    return{
      store
    }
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