<template>
  <div class="admin-login-container">
    <div class="admin-login-card">
      <h2>Админ-панель</h2>
      
      <!-- Шаг 1: Входные данные -->
      <div v-if="step === 1" class="login-step">
        <div class="input-group">
          <input 
            type="email" 
            placeholder="Email" 
            v-model="admin.email"
            :class="{ 'input-error': errors.email }"
            @input="validateEmail"
          >
          <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
        </div>

        <!-- <div class="input-group">
          <input 
            type="text" 
            placeholder="Номер телефона" 
            v-model="admin.phone"
            :class="{ 'input-error': errors.phone }"
            @input="validatePhone"
          >
          <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
        </div> -->

        <div class="input-group">
          <input 
            type="password" 
            placeholder="Пароль" 
            v-model="admin.password"
            :class="{ 'input-error': errors.password }"
            @input="validatePassword"
          >
          <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
        </div>

        <button @click="sendCode" :disabled="isFormInvalid" class="btn-primary">
          <span v-if="!sendingCode">Получить код</span>
          <span v-else>Отправляем... ({{ countdown }})</span>
        </button>
      </div>

      <!-- Шаг 2: Ввод кода -->
      <div v-if="step === 2" class="verification-step">
        <div class="input-group">
          <input 
            type="text" 
            placeholder="Код из письма" 
            v-model="admin.verificationCode"
            :class="{ 'input-error': errors.verificationCode }"
            @input="validateCode"
          >
          <div v-if="errors.verificationCode" class="error-message">{{ errors.verificationCode }}</div>
        </div>

        <div class="resend-container">
          <span v-if="!resendAvailable">
            Повторная отправка через {{ resendCountdown }} сек
          </span>
          <button v-else @click="resendCode" class="btn-link">
            Отправить код повторно
          </button>
        </div>

        <div class="buttons">
          <button @click="backToLogin" class="btn-secondary">Назад</button>
          <button @click="verifyCode" :disabled="isCodeInvalid" class="btn-primary">Войти</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import adminService from '@/services/adminService';

export default {
  data() {
    return {
      step: 1, // 1 - ввод данных, 2 - ввод кода
      sendingCode: false,
      resendAvailable: false,
      countdown: 60,
      resendCountdown: 30,
      admin: {
        email: '',
        password: '',
        verificationCode: ''
      },
      errors: {
        email: '',
        password: '',
        verificationCode: ''
      },
      verificationToken: null
    }
  },
  computed: {
    isFormInvalid() {
      return !!this.errors.email ||
             !!this.errors.password ||
             !this.admin.email ||
             !this.admin.password;
    },
    isCodeInvalid() {
      return !this.admin.verificationCode; // ❗ только пустое поле блокирует кнопку
    }
  },
  methods: {
    validateEmail() {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!this.admin.email) {
        this.errors.email = 'Email обязателен';
      } else if (!emailRegex.test(this.admin.email)) {
        this.errors.email = 'Некорректный формат email';
      } else {
        this.errors.email = '';
      }
    },
    validatePassword() {
      if (!this.admin.password) {
        this.errors.password = 'Пароль обязателен';
      } else if (this.admin.password.length < 8) {
        this.errors.password = 'Пароль должен быть не менее 8 символов';
      } else {
        this.errors.password = '';
      }
    },
    async sendCode() {
      if (this.isFormInvalid) return;

      this.sendingCode = true;
      try {
        const response = await adminService.sendVerificationCode(
          this.admin.email, 
          this.admin.password
        );
        
        this.verificationToken = response.data.token;
        this.startCountdown();
      } catch (error) {
        this.errors.email = 'Ошибка при отправке кода. Проверьте данные.';
      } finally {
        this.sendingCode = false;
      }
    },
    startCountdown() {
      this.step = 2;
      this.countdown = 60;
      
      const interval = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(interval);
          this.resendAvailable = true;
        }
      }, 1000);
    },
    async resendCode() {
      this.resendAvailable = false;
      this.resendCountdown = 30;
      
      try {
        await adminService.resendVerificationCode(this.admin.email);
        
        const resendInterval = setInterval(() => {
          this.resendCountdown--;
          if (this.resendCountdown <= 0) {
            clearInterval(resendInterval);
            this.resendAvailable = true;
          }
        }, 1000);
      } catch (error) {
        this.resendAvailable = true;
      }
    },
    backToLogin() {
      this.step = 1;
      this.admin.verificationCode = '';
      this.errors.verificationCode = '';
    },
    async verifyCode() {
      const codeRegex = /^\d{6}$/;
      if (!this.admin.verificationCode) {
        this.errors.verificationCode = 'Код обязателен';
        return;
      } else if (!codeRegex.test(this.admin.verificationCode)) {
        this.errors.verificationCode = 'Код должен содержать 6 цифр';
        return;
      } else {
        this.errors.verificationCode = '';
      }

      try {
        const response = await adminService.verifyCode(
          this.verificationToken, 
          this.admin.verificationCode
        );
        
        localStorage.setItem('admin_token', response.data.access_token);
        this.$router.push('/admindashboard');
      } catch (error) {
        this.errors.verificationCode = 'Неверный код. Попробуйте еще раз.';
      }
    }
  }
}
</script>



<style scoped>
.admin-login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  padding: 20px;
}

.admin-login-card {
  background: rgba(26, 32, 44, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.admin-login-card h2 {
  color: white;
  text-align: center;
  margin-bottom: 30px;
  font-size: 2rem;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.input-group {
  margin-bottom: 20px;
}

.input-group input {
  box-sizing: border-box;
  width: 100%;
  padding: 14px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
  transition: all 0.3s;
}

.input-group input:focus {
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
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: linear-gradient(90deg, #48bb78, #38a169);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 10px;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(72, 187, 120, 0.3);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  padding: 12px 24px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.3);
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-secondary:hover {
  background: rgba(30, 41, 59, 0.7);
  color: white;
}

.btn-link {
  color: #48bb78;
  text-decoration: none;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.2s;
}

.btn-link:hover {
  color: #38a169;
  text-decoration: underline;
}

.resend-container {
  margin: 20px 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.buttons {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.buttons button:first-child {
  flex: 1;
}

.buttons button:last-child {
  flex: 2;
}

/* Адаптивность */
@media (max-width: 500px) {
  .admin-login-card {
    padding: 30px 20px;
  }
  
  .buttons {
    flex-direction: column;
  }
}
</style>
