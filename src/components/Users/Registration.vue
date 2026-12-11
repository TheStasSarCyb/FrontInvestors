<template>
  <div class="registration-container">
    <!-- Контейнер для изображения и формы -->
    <div class="registration-content">
      <!-- Изображение -->
      <div class="image-container">
        <img src="@/Images/Logo.png" rel="preload" width="300" height="300" class="unselectable" />
      </div>

      <!-- Основная форма регистрации -->
      <div v-if="step === 1" class="form-container">
        <h1>Регистрация</h1>
        <form @submit.prevent="startRegistration" class="cont-form">
          <!-- Имя -->
          <div class="input-group">
            <input 
              type="text" 
              placeholder="Имя" 
              v-model="name"
              @input="validateName"
              @blur="validateName"
              :class="{ 'input-error': errors.name }"
            >
            <div v-if="errors.name" class="error-message">{{ errors.name }}</div>
          </div>

          <!-- Email -->
          <div class="input-group">
            <input 
              type="email" 
              placeholder="Email" 
              v-model="email"
              @input="validateEmail"
              @blur="validateEmail"
              :class="{ 'input-error': errors.email }"
            >
            <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
          </div>

          <!-- Номер телефона -->
          <div class="input-group">
            <input 
              type="tel" 
              placeholder="Номер телефона" 
              v-model="phone"
              @input="validatePhone"
              @blur="validatePhone"
              :class="{ 'input-error': errors.phone }"
            >
            <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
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
            >
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>

          <!-- Реферальный код (опционально) -->
          <div class="input-group">
            <input 
              type="text" 
              placeholder="Код приглашения (необязательно)" 
              v-model="referralCode"
              @input="validateReferralCode"
              :class="{ 'input-error': errors.referralCode }"
            >
            <div v-if="errors.referralCode" class="error-message">{{ errors.referralCode }}</div>
          </div>

          <button class="button-submit" type="submit" :disabled="isFormInvalid">
            <span v-if="load !== 1">Зарегистрироваться</span>
            <span v-else class="loading-container">
              <div class="loading-spinner"></div>
              <span>Отправляем коды...</span>
            </span>
          </button>
          
          <div v-if="errorMessage" class="error-message global-error">
            {{ errorMessage }}
          </div>
        </form>
        <div class="login-link">
          Уже есть аккаунт? <router-link to="/login">Войти</router-link>
        </div>
      </div>

      <!-- Форма ввода кодов верификации -->
      <div v-if="step === 2" class="form-container">
        <h1>Подтверждение</h1>
        <p class="verification-subtitle">
          Мы отправили код подтверждения на ваш email 
          Пожалуйста, введите его для завершения регистрации.
        </p>
        
        <form @submit.prevent="verifyCodes" class="cont-form">
          <!-- Код из email -->
          <div class="input-group">
            <input 
              type="text" 
              placeholder="Код из email" 
              v-model="emailCode"
              @input="validateEmailCode"
              :class="{ 'input-error': errors.emailCode }"
            >
            <div v-if="errors.emailCode" class="error-message">{{ errors.emailCode }}</div>
          </div>

          <!-- Таймер повторной отправки -->
          <div v-if="resendTimer > 0" class="timer-info">
            Повторная отправка через {{ resendTimer }} сек
          </div>
          
          <button 
            type="button" 
            class="resend-btn" 
            :disabled="resendTimer > 0"
            @click="resendCodes"
          >
            Отправить коды повторно
          </button>

          <button class="button-submit" type="submit" :disabled="isVerifyFormInvalid">
            <span v-if="load !== 2">Подтвердить</span>
            <span v-else class="loading-container">
              <div class="loading-spinner"></div>
              <span>Подтверждаем...</span>
            </span>
          </button>
        </form>
        
        <div class="back-link">
          <a @click="goBackToRegistration">Вернуться к регистрации</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import authService from '@/services/authService';

export default {
  data() {
    return {
      step: 1, // 1 - регистрация, 2 - верификация
      load: 0,
      name: '',
      email: '',
      phone: '',
      password: '',
      referralCode: '', // Новое поле для реферального кода
      emailCode: '',
      errors: {
        name: '',
        email: '',
        phone: '',
        password: '',
        emailCode: '',
        referralCode: ''
      },
      errorMessage: '',
      successMessage: '',
      resendTimer: 0,
      registrationData: null // Сохраняем данные для повторной отправки
    }
  },
  computed: {
    isFormInvalid() {
      return !!this.errors.name || 
             !!this.errors.email || 
             !!this.errors.phone || 
             !!this.errors.password || 
             !!this.errors.referralCode ||
             this.load === 1 ||
             !this.name ||
             !this.email ||
             !this.phone ||
             !this.password
    },
    isVerifyFormInvalid() {
      return !!this.errors.emailCode || 
             this.load === 2 ||
             !this.emailCode
    }
  },
  methods: {
    validateName() {
      if (!this.name.trim()) {
        this.errors.name = 'Имя обязательно для заполнения';
      } else if (this.name.length < 2) {
        this.errors.name = 'Имя должно содержать минимум 2 символа';
      } else if (this.name.length > 24) {
        this.errors.name = 'Имя не должно превышать 24 символов';
      } else {
        this.errors.name = '';
      }
    },
    validateEmail() {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      
      if (!this.email) {
        this.errors.email = 'Email обязателен';
      } else if (!emailRegex.test(this.email)) {
        this.errors.email = 'Некорректный формат email';
      } else if (this.email.length > 36){
        this.errors.email = 'Email не должен превышать 36 символов'
      } else {
        this.errors.email = '';
      }
    },
    validatePhone() {
      // Проверка формата телефона (пример для международного формата)
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      
      if (!this.phone) {
        this.errors.phone = 'Телефон обязателен';
      } else if (!phoneRegex.test(this.phone.replace(/[\s\-\(\)]/g, ''))) {
        this.errors.phone = 'Некорректный формат телефона';
      } else {
        this.errors.phone = '';
      }
    },
    validatePassword() {
      if (!this.password) {
        this.errors.password = 'Пароль обязателен';
      } else if (this.password.length < 6) {
        this.errors.password = 'Пароль должен быть не менее 6 символов';
      } else if (this.password.length > 14){
        this.errors.password = 'Пароль должен быть не более 14 символов';
      } else if (!/[A-Z]/.test(this.password)) {
        this.errors.password = 'Пароль должен содержать хотя бы одну заглавную букву';
      } else if (!/[0-9]/.test(this.password)) {
        this.errors.password = 'Пароль должен содержать хотя бы одну цифру';
      } else {
        this.errors.password = '';
      }
    },
    validateReferralCode() {
      // Реферальный код опционален, но если введен, проверяем его формат
      if (this.referralCode && this.referralCode.length > 0) {
        const codeRegex = /^[a-zA-Z0-9_-]{4,12}$/; // Пример формата кода
        if (!codeRegex.test(this.referralCode)) {
          this.errors.referralCode = 'Некорректный формат реферального кода';
        } else {
          this.errors.referralCode = '';
        }
      } else {
        this.errors.referralCode = ''; // Пустой код допустим
      }
    },
    validateEmailCode() {
      if (!this.emailCode) {
        this.errors.emailCode = 'Код обязателен';
      } else if (!/^\d{6}$/.test(this.emailCode)) {
        this.errors.emailCode = 'Код должен содержать 6 цифр';
      } else {
        this.errors.emailCode = '';
      }
    },
    validateForm() {
      this.validateName();
      this.validateEmail();
      this.validatePhone();
      this.validatePassword();
      this.validateReferralCode();
      return !this.isFormInvalid;
    },
    validateVerifyForm() {
      this.validateEmailCode();
      return !this.isVerifyFormInvalid;
    },
    async startRegistration() {
      console.log("Кнопка нажата, startRegistration вызван");
      if (this.validateForm()) {
        this.load = 1;
        this.errorMessage = '';
        
        try {
          // Сохраняем данные для возможной повторной отправки
          this.registrationData = {
            name: this.name,
            email: this.email,
            phone: this.phone,
            password: this.password,
            referralCode: this.referralCode || null
          };

          // Отправляем запрос на регистрацию и отправку кодов
          await authService.registerWithVerification(
            this.email, 
            this.password, 
            this.name, 
            this.phone,
            this.referralCode || "нет" // Передаем реферальный код, если он есть
          );
          
          console.log("Запрос отправлен")

          // Переходим к этапу верификации
          this.step = 2;
          
          // Запускаем таймер для повторной отправки
          this.startResendTimer();
          
        } catch (error) {
          console.log(error)
          this.errorMessage = error.response?.data?.message || 'Ошибка при регистрации. Попробуйте позже.';
        } finally {
          this.load = 0;
        }
      }
      else{
        console.log("Форма НЕ валидна, ошибки:", this.errors);
      }
    },
    async verifyCodes() {
      if (this.validateVerifyForm()) {
        this.load = 2;
        this.errorMessage = '';
        
        try {
          // Отправляем коды для верификации
          const response = await authService.verifyRegistration(
            this.email,
            this.emailCode
          );
          
          // После успешной верификации нужно выполнить вход
          await authService.login(this.email, this.password);
          
          // Теперь получаем информацию о пользователе (запрос будет с токеном)
          const userResponse = await authService.getCurrentUser();
          const serverUser = userResponse.data;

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
          );

          // Перенаправляем на главную
          this.$router.push('/main');
          
        } catch (error) {
          this.errorMessage = error.response?.data?.message || 'Неверные коды. Попробуйте еще раз.';
        } finally {
          this.load = 0;
        }
      }
    },
    startResendTimer() {
      this.resendTimer = 60;
      const timer = setInterval(() => {
        this.resendTimer--;
        if (this.resendTimer <= 0) {
          clearInterval(timer);
        }
      }, 1000);
    },
    async resendCodes() {
      if (this.resendTimer > 0 || !this.registrationData) return;
      
      this.load = 1;
      try {
        await authService.resendVerificationCodes(
          this.registrationData.email
        );
        this.startResendTimer();
      } catch (error) {
        this.errorMessage = 'Ошибка при отправке кодов. Попробуйте позже.';
      } finally {
        this.load = 0;
      }
    },
    goBackToRegistration() {
      this.step = 1;
      this.emailCode = '';
      this.errors.emailCode = '';
      this.errorMessage = '';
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
  min-height: 100vh;
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  padding: 20px;
}

.registration-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1200px;
}

/* Контейнер для изображения */
.image-container {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

/* Контейнер для формы */
.form-container {
  width: 100%;
  max-width: 500px;
  background: rgba(26, 32, 44, 0.8);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.cont-form {
  width: 100%;
}

h1 {
  margin-bottom: 20px;
  color: white;
  font-size: 2.2rem;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
  text-align: center;
}

.verification-subtitle {
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  margin-bottom: 30px;
  line-height: 1.5;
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

.global-error {
  margin-top: 15px;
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
  width: 100%;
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

/* Кнопка повторной отправки */
.resend-btn {
  background: rgba(72, 187, 120, 0.1);
  border: 1px solid rgba(72, 187, 120, 0.3);
  color: #48bb78;
  margin: 15px 0;
  padding: 10px;
  font-size: 14px;
  width: 100%;
}

.resend-btn:hover:not(:disabled) {
  background: rgba(72, 187, 120, 0.15);
  transform: none;
}

.resend-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Информация о таймере */
.timer-info {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  text-align: center;
  margin: 15px 0;
}

/* Ссылка для возврата */
.back-link {
  margin-top: 20px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  text-align: center;
}

.back-link a {
  color: #48bb78;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s;
}

.back-link a:hover {
  color: #38a169;
  text-decoration: underline;
}

/* Адаптивность */
@media (min-width: 768px) {
  .registration-content {
    flex-direction: row;
    align-items: flex-start;
    justify-content: center;
    gap: 60px;
  }
  
  .image-container {
    margin-bottom: 0;
    margin-right: 0;
  }
  
  .form-container {
    margin-top: 40px;
  }
}
.unselectable{position: relative;
  top: 150px;
}

@media (max-width: 768px) {
  .form-container {
    padding: 30px;
  }

  .unselectable{
    position: static;
    top: 0px;
  }
}

@media (max-width: 500px) {
  .form-container {
    padding: 25px;
    margin: 0 10px;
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

.unselectable{
  user-select: none;
  -moz-user-select: none;
  -webkit-user-drag: none;
  -webkit-user-select: none;
  -ms-user-select: none;
}

@media (max-width: 600px){
  .form-container{
    width: auto;
  }
}
</style>