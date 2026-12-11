<template>
  <nav class="navbar">
    <div class="container">
      <div class="logo">
        <router-link to="/main">
          <h1>AIWA</h1>
          <h1>Capital</h1>
        </router-link>
      </div>
      
      <!-- Гамбургер-меню для мобильных -->
      <div class="mobile-toggle" @click="toggleMobileMenu" :class="{ 'active': isMobileMenuOpen }">
        <div class="bar top"></div>
        <div class="bar middle"></div>
        <div class="bar bottom"></div>
      </div>
      
      <!-- Навигационные ссылки -->
      <div class="nav-links" :class="{ 'mobile-active': isMobileMenuOpen }">
        <router-link to="/" @click="closeMobileMenu">
          Новости
        </router-link>
        <router-link to="/projects" @click="closeMobileMenu">
          Проекты
        </router-link>
        <router-link to="/referal" @click="closeMobileMenu">
          Реферальная система
        </router-link>
        <router-link to="/profile" @click="closeMobileMenu">
          Личный кабинет
        </router-link>
        <router-link to="/support" @click="closeMobileMenu">
          Поддержка
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script>
export default {
  data() {
    return {
      isMobileMenuOpen: false
    }
  },
  methods: {
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
      
      // Добавляем класс к body, чтобы предотвратить прокрутку при открытом меню
      if (this.isMobileMenuOpen) {
        document.body.style.overflow = 'hidden';
        document.body.classList.add('mobile-menu-open');
      } else {
        document.body.style.overflow = '';
        document.body.classList.remove('mobile-menu-open');
      }
    },
    closeMobileMenu() {
      this.isMobileMenuOpen = false;
      document.body.style.overflow = '';
      document.body.classList.remove('mobile-menu-open');
    }
  },
  beforeUnmount() {
    // Убедимся, что восстанавливаем возможность прокрутки при уничтожении компонента
    document.body.style.overflow = '';
    document.body.classList.remove('mobile-menu-open');
  }
}
</script>

<style scoped>
/* Добавляем overflow-x: hidden для предотвращения горизонтального скролла */
html, body {
  overflow-x: hidden;
  margin: 0;
  padding: 0;
}

/* Критически важное изменение: добавляем класс для контента */
body:not(.mobile-menu-open) > #app > .content {
  padding-top: 70px !important;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  background: rgba(26, 32, 44, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(72, 187, 120, 0.2);
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  height: 70px; /* Фиксируем высоту для правильного расчета отступа */
}

.navbar:hover {
  background: rgba(26, 32, 44, 0.9);
}

.container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.logo h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #E8D3C5; /* Светло-бежевый цвет */
  font-weight: 700;
  letter-spacing: 0.5px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.logo a {
  text-decoration: none;
  color: inherit;
}

/* Стили для гамбургер-меню - УЛУЧШЕНО */
.mobile-toggle {
  display: none;
  flex-direction: column;
  cursor: pointer;
  z-index: 1001;
  width: 28px;
  height: 22px;
  justify-content: space-between;
  transition: all 0.3s ease;
}

.bar {
  width: 100%;
  height: 3px;
  background-color: #E8D3C5;
  border-radius: 3px;
  transition: all 0.3s ease;
  position: relative;
}

/* Анимация для гамбургер-иконки */
.mobile-toggle.active .top {
  transform: translateY(9px) rotate(45deg);
  width: 110%;
}

.mobile-toggle.active .middle {
  opacity: 0;
}

.mobile-toggle.active .bottom {
  transform: translateY(-9px) rotate(-45deg);
  width: 110%;
}

/* Навигационные ссылки */
.nav-links {
  display: flex;
  gap: 30px;
  margin-left: auto;
}

/* ИСПРАВЛЕНО: Ссылки теперь видны на десктопе */
.nav-links a {
  /* ИЗМЕНЕНО: белый цвет заменен на светло-бежевый */
  color: rgba(232, 211, 197, 0.8); /* #E8D3C5 с прозрачностью 0.8 */
  text-decoration: none;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Анимация только для мобильного меню */
@media (max-width: 768px) {
  .nav-links a {
    opacity: 0;
    transform: translateX(-20px);
  }
  
  .nav-links.mobile-active a {
    opacity: 1;
    transform: translateX(0);
  }
  
  /* Добавляем задержку для каждого пункта меню */
  .nav-links a:nth-child(1) { transition-delay: 0.1s; }
  .nav-links a:nth-child(2) { transition-delay: 0.2s; }
  .nav-links a:nth-child(3) { transition-delay: 0.3s; }
  .nav-links a:nth-child(4) { transition-delay: 0.4s; }
}

/* ИЗМЕНЕНО: белый цвет заменен на светло-бежевый */
.nav-links a:hover {
  color: #E8D3C5;
}

/* ИЗМЕНЕНО: белый цвет заменен на светло-бежевый */
.nav-links a.router-link-exact-active {
  color: #E8D3C5;
  background: rgba(72, 187, 120, 0.2);
}

.nav-links a::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #48bb78, #38a169);
  transition: width 0.3s ease;
}

.nav-links a:hover::after,
.nav-links a.router-link-exact-active::after {
  width: 100%;
}

/* Адаптивность */
@media (max-width: 1200px) {
  .nav-links {
    gap: 25px;
  }
}

@media (max-width: 992px) {
  .nav-links {
    gap: 20px;
  }
  
  .logo h1 {
    font-size: 1.6rem;
  }
}

@media (max-width: 768px) {
  /* ИЗМЕНЕНО: сделано непрозрачным (1.0 вместо 0.8) */
  .nav-links {
    display: flex;
    position: fixed;
    top: 1px;
    right: -100%;
    flex-direction: column;
    background: rgba(26, 32, 44, 1.0); /* Изменено с 0.8 на 1.0 */
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    width: 280px;
    height: calc(100vh - 70px);
    padding: 20px;
    border-left: 1px solid rgba(72, 187, 120, 0.2);
    box-shadow: -5px 0 15px rgba(0, 0, 0, 0.15);
    transition: right 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    z-index: 999;
    overflow-y: auto;
    border-radius: 0 10px 10px 0;
    padding-top: 80px;
  }
  
  .nav-links.mobile-active {
    right: 0;
    transition-timing-function: ease-out;
  }
  
  /* Показываем гамбургер-меню */
  .mobile-toggle {
    display: flex;
    z-index: 1001;
  }
  
  /* Стили для мобильного меню */
  .nav-links a {
    padding: 15px;
    font-size: 1.1rem;
    border-radius: 10px;
    margin: 5px 0;
  }
  
  .nav-links a::after {
    bottom: 0;
    right: 20px;
    height: 1px;
  }
  
  .nav-links::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 10px;
    background: linear-gradient(to bottom, 
      rgba(0, 0, 0, 0.2) 0%, 
      rgba(0, 0, 0, 0) 100%);
    border-radius: 10px 10px 0 0;
  }
}

@media (max-width: 576px) {
  .logo h1 {
    font-size: 1.4rem;
  }
  
  .mobile-toggle {
    width: 26px;
  }
  
  .bar {
    width: 100%;
  }
  
  .container {
    padding: 0 15px;
  }
}

/* Дополнительная адаптация для очень маленьких экранов */
@media (max-width: 360px) {
  .logo h1 {
    font-size: 1.25rem;
  }
  
  .container {
    padding: 0 10px;
  }
  
  .mobile-toggle {
    width: 24px;
  }
  
  .bar {
    height: 2.5px;
    margin: 2.5px 0;
  }
}

/* Критически важное изменение: добавляем затемнение при открытом мобильном меню */
body.mobile-menu-open::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 997;
  transition: opacity 0.3s ease;
  opacity: 0;
  animation: fadeIn 0.3s forwards;
}

@keyframes fadeIn {
  to { opacity: 0.5; }
}

@keyframes fadeOut {
  to { opacity: 0; }
}
</style>