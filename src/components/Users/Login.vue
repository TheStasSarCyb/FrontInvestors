<template>
  <div class="registration-container">
    <img src="@/Images/Logo.png" rel="preload" width="300" height="300" class="unselectable"/>
    <h1>Вход</h1>
    <form @submit.prevent="login" class="cont-form">
      <!-- Email -->
      <div class="input-group">
        <input 
          type="email" 
          placeholder="Email" 
          v-model="email"
          @input="validateEmail"
          @blur="validateEmail"
          :class="{ 'input-error': errors.email }"
          :disabled="load === 1"
        >
        <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
      </div>

      <!-- Пароль -->
      <div class="input-group">
        <input 
          type="password" 
          placeholder="Пароль" 
          v-model="password"
          @input="validatePassword"
          @blur="validatePassword"
          :class="{ 'input-error': errors.password }"
          :disabled="load === 1"
        >
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>

      <button class="button-submit" type="submit" :disabled="isFormInvalid">
        <span v-if="load !== 1">Войти</span>
        <span v-else class="loading-container">
          <div class="loading-spinner"></div>
          <span>Входим...</span>
        </span>
      </button>
      
      <div class="options">
        <router-link to ="/forgotPass" class="forgot-password" @click.prevent="goToForgotPassword">Забыли пароль?</router-link>
      </div>
      
      <div v-if="successMessage" class="success-message">
        {{ successMessage }}
      </div>
      <div v-else-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
    </form>
    <div class="login-link">
    Впервые у нас? <router-link to="/registration">Зарегистрироваться</router-link>
    </div>
  </div>
</template>

<script>
import authService from '@/services/authService';

export default {
  data() {
    return {
      load: 0,
      name: '',
      email: '',
      password: '',
      errors: {
        name: '',
        email: '',
        password: ''
      },
      successMessage: '',
      errorMessage: ''
    }
  },
  computed: {
    isFormInvalid() {
      return !!this.errors.email || !!this.errors.password || this.load === 1
    }
  },
  methods: {
    validateEmail() {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      
      if (!this.email) {
        this.errors.email = 'Email обязателен';
      } else if (!emailRegex.test(this.email)) {
        this.errors.email = 'Некорректный формат email';
      } else {
        this.errors.email = '';
      }
    },
    validatePassword() {
      if (!this.password) {
        this.errors.password = 'Пароль обязателен';
      } else if (this.password.length < 6) {
        this.errors.password = 'Пароль должен быть не менее 6 символов';
      } else if (!/[A-Z]/.test(this.password)) {
        this.errors.password = 'Пароль должен содержать хотя бы одну заглавную букву';
      } else if (!/[0-9]/.test(this.password)) {
        this.errors.password = 'Пароль должен содержать хотя бы одну цифру';
      } else if (this.password.length > 14){
        this.errors.password = 'Пароль должен быть не более 14 символов'
      } else {
        this.errors.password = '';
      }
    },
    validateForm() {
      this.validateEmail();
      this.validatePassword();
      return !this.isFormInvalid;
    },
    async login() {
      if (this.validateForm()) {
        this.load = 1
        try {
          await authService.login(this.email, this.password);
          // Получаем информацию о пользователе
          const response = await authService.getCurrentUser();
          const serverUser = response.data;
          
          localStorage.setItem(
            'user',
            JSON.stringify({
              id: serverUser.id,
              name: serverUser.name,
              email: serverUser.email,
              balance: serverUser.balance,
              tg: serverUser.tg,
              referralCode: serverUser.ref_code
            })
          )
          
          // Перенаправляем на главную
          const termsAccepted = localStorage.getItem('termsAccepted') === 'true';

          if (termsAccepted){
            this.$router.push('/news')
          }
          else{
            this.$router.push('/main');
          }
        } catch (error) {
          console.log("ПОЙМАЛ")
          this.errorMessage = 'Неверный email или пароль. Попробуйте еще раз.';
        }
        this.load = 0
      }
    },
    goToForgotPassword() {
      this.$router.push('/forgotPass');
    }
  }
}
</script>

<style scoped>
.registration-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
}

.cont-form{
  width: 30%;
}

.button-submit{
  width: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

h1 {
  margin-bottom: 30px;
  color: white;
  font-size: 2.2rem;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.input-group {
  width: 100%;
  margin-bottom: 20px;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  background-color: #2d3748;
  border: 2px solid transparent;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  transition: all 0.3s ease;
}

input:focus {
  outline: none;
  border-color: #48bb78;
  box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.2);
}

.input-error {
  border-color: #e53e3e !important;
}

.error-message {
  color: #e53e3e;
  font-size: 13px;
  margin-top: 6px;
  height: 18px;
  padding-left: 5px;
  text-align: left;
  animation: fadeIn 0.3s;
}

.success-message {
  color: #48bb78;
  margin-top: 15px;
  font-weight: 500;
  text-align: center;
  animation: fadeIn 0.5s;
}

button {
  padding: 14px;
  background: linear-gradient(to right, #48bb78, #38a169);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: relative;
}

button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
  background: linear-gradient(to right, #38a169, #2b7a52);
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Анимация загрузки */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Адаптивность */
@media (max-width: 480px) {
  input, button {
    max-width: 100%;
  }
  
  h1 {
    font-size: 1.8rem;
  }
}

.login-link {
  margin-top: 20px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  text-align: center;
}

.login-link a {
  color: #48bb78;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.login-link a:hover {
  color: #38a169;
  text-decoration: underline;
}

.options {
  display: flex;
  /* justify-content: flex-end; */
  justify-content: center;
  margin: 10px 0;
}

.forgot-password {
  justify-content: center;
  color: #48bb78;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.forgot-password:hover {
  justify-content: center;
  color: #38a169;
  text-decoration: underline;
}

@media (max-width: 900px){
  .cont-form{
    width: 70%;
  }
}
@media (max-width: 500px){
  .cont-form{
    width: 90%;
  }
}

.unselectable{
  user-drag: none; 
  user-select: none;
  -moz-user-select: none;
  -webkit-user-drag: none;
  -webkit-user-select: none;
  -ms-user-select: none;
}
</style>