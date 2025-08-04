<template>
  <div class="main-screen">
    <navbar />
    <div class="terms-window">
      <h2>Условия использования</h2>
      <p>...</p>
      <router-link to="/news" class="but">Принять</router-link>
    </div>
  </div>
</template>

<script>
import Navbar from './Navbar.vue'

export default {
  methods: {
    acceptTerms() {
      // Логика принятия условий
    }
  }
}
</script>

<style scoped>
.main-screen {
  position: relative;
  min-height: 100vh;
  background-color: #1a202c;
}

.terms-window {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #2d3748;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
}

.but {
  text-decoration: none;
  padding: 10px 20px;
  background-color: #48bb78;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  color: white;
  transition: background-color 0.3s;
}

.but:hover {
  background-color: #38a169;
  text-decoration: none;
  color: white;
}
</style>