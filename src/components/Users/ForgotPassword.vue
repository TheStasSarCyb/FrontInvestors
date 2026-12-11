<!-- src/components/Users/ForgotPassword.vue -->
<template>
  <div class="forgot-password-container">
    <img src="@/Images/Logo.png" rel="preload" width="300" height="300" class="unselectable"/>
    <h1>Восстановление пароля</h1>
    
    <!-- Этап 1: Ввод email -->
    <div v-if="step === 1" class="cont-form">
      <p class="instruction">Введите ваш email, и мы отправим код для восстановления пароля.</p>
      
      <div class="input-group">
        <input 
          type="email" 
          placeholder="Email" 
          v-model="email"
          @input="validateEmail"
          @blur="validateEmail"
          :class="{ 'input-error': errors.email }"
          :disabled="loading"
        >
        <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
      </div>

      <button class="button-submit" type="button" @click="sendResetCode" :disabled="isEmailInvalid || loading">
        <span v-if="!loading">Отправить код</span>
        <span v-else class="loading-container">
          <div class="loading-spinner"></div>
          <span>Отправляем...</span>
        </span>
      </button>
      
      <div v-if="message" class="message" :class="{ 'error-message': messageType === 'error', 'success-message': messageType === 'success' }">
        {{ message }}
      </div>
    </div>
    
    <!-- Этап 2: Ввод кода -->
    <div v-if="step === 2" class="cont-form">
      <p class="instruction">Мы отправили код подтверждения на ваш email {{ email }}. Введите его ниже.</p>
      
      <div class="input-group">
        <input 
          type="text" 
          placeholder="Код из письма" 
          v-model="resetCode"
          @input="validateCode"
          :class="{ 'input-error': errors.code }"
          :disabled="loading"
        >
        <div v-if="errors.code" class="error-message">{{ errors.code }}</div>
      </div>

      <button class="button-submit" type="button" @click="verifyCode" :disabled="isCodeInvalid || loading">
        <span v-if="!loading">Проверить код</span>
        <span v-else class="loading-container">
          <div class="loading-spinner"></div>
          <span>Проверяем...</span>
        </span>
      </button>
      
      <div v-if="resendTimer > 0" class="timer-info">
        Повторная отправка через {{ resendTimer }} сек
      </div>
      
      <button 
        type="button" 
        class="resend-btn" 
        :disabled="resendTimer > 0 || loading"
        @click="resendResetCode"
      >
        Отправить код повторно
      </button>
      
      <div v-if="message" class="message" :class="{ 'error-message': messageType === 'error', 'success-message': messageType === 'success' }">
        {{ message }}
      </div>
    </div>
    
    <!-- Этап 3: Установка нового пароля -->
    <div v-if="step === 3" class="cont-form">
      <p class="instruction">Введите новый пароль.</p>
      
      <div class="input-group">
        <input 
          type="password" 
          placeholder="Новый пароль" 
          v-model="newPassword"
          @input="validateNewPassword"
          :class="{ 'input-error': errors.newPassword }"
          :disabled="loading"
        >
        <div v-if="errors.newPassword" class="error-message">{{ errors.newPassword }}</div>
      </div>
      
      <div class="input-group">
        <input 
          type="password" 
          placeholder="Подтвердите пароль" 
          v-model="confirmPassword"
          @input="validateConfirmPassword"
          :class="{ 'input-error': errors.confirmPassword }"
          :disabled="loading"
        >
        <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
      </div>

      <button class="button-submit" type="button" @click="changePassword" :disabled="isPasswordInvalid || loading">
        <span v-if="!loading">Изменить пароль</span>
        <span v-else class="loading-container">
          <div class="loading-spinner"></div>
          <span>Сохраняем...</span>
        </span>
      </button>
      
      <div v-if="message" class="message" :class="{ 'error-message': messageType === 'error', 'success-message': messageType === 'success' }">
        {{ message }}
      </div>
    </div>
    
    <div class="back-link">
      <a @click="goBack">← Назад к входу</a>
    </div>
  </div>
</template>

<script>
import authService from '@/services/authService';

export default {
  data() {
    return {
      step: 1, // 1 - ввод email, 2 - ввод кода, 3 - установка пароля
      email: '',
      resetCode: '',
      newPassword: '',
      confirmPassword: '',
      loading: false,
      resendTimer: 0,
      message: '',
      messageType: '', // 'success' или 'error'
      errors: {
        email: '',
        code: '',
        newPassword: '',
        confirmPassword: ''
      }
    }
  },
  computed: {
    isEmailInvalid() {
      return !!this.errors.email || !this.email;
    },
    isCodeInvalid() {
      return !!this.errors.code || !this.resetCode;
    },
    isPasswordInvalid() {
      return !!this.errors.newPassword || !!this.errors.confirmPassword || 
             !this.newPassword || !this.confirmPassword;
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
    validateCode() {
      if (!this.resetCode) {
        this.errors.code = 'Код обязателен';
      } else if (!/^\d{6}$/.test(this.resetCode)) {
        this.errors.code = 'Код должен содержать 6 цифр';
      } else {
        this.errors.code = '';
      }
    },
    validateNewPassword() {
      if (!this.newPassword) {
        this.errors.newPassword = 'Пароль обязателен';
      } else if (this.newPassword.length < 6) {
        this.errors.newPassword = 'Пароль должен быть не менее 6 символов';
      } else if (!/[A-Z]/.test(this.newPassword)) {
        this.errors.newPassword = 'Пароль должен содержать хотя бы одну заглавную букву';
      } else if (!/[0-9]/.test(this.newPassword)) {
        this.errors.newPassword = 'Пароль должен содержать хотя бы одну цифру';
      } else if (this.newPassword.length > 14){
        this.errors.newPassword = 'Пароль должен быть не более 14 символов';
      } else {
        this.errors.newPassword = '';
      }
    },
    validateConfirmPassword() {
      if (!this.confirmPassword) {
        this.errors.confirmPassword = 'Подтверждение пароля обязательно';
      } else if (this.confirmPassword !== this.newPassword) {
        this.errors.confirmPassword = 'Пароли не совпадают';
      } else {
        this.errors.confirmPassword = '';
      }
    },
    async sendResetCode() {
        console.log(this.validateEmail(), this.isEmailInvalid);
      if (!this.isEmailInvalid) {
        console.log(this.validateEmail, this.isEmailInvalid);
        this.loading = true;
        this.message = '';
        
        try {
          await authService.sendResetPasswordCode(this.email);
          this.message = 'Код для восстановления пароля отправлен на ваш email.';
          this.messageType = 'success';
          this.step = 2;
          this.startResendTimer();
        } catch (error) {
          this.message = error.response?.data?.message || 'Ошибка при отправке кода. Попробуйте позже.';
          this.messageType = 'error';
        } finally {
          this.loading = false;
        }
      }
    },
    async verifyCode() {
  // Вызываем валидацию для обновления состояния ошибок
        this.validateCode();
        
        // Используем вычисляемое свойство isCodeInvalid
        if (!this.isCodeInvalid) {
            this.loading = true;
            this.message = '';
            
            try {
            await authService.verifyResetCode(this.email, this.resetCode);
            console.log("HERE")
            this.message = 'Код подтвержден. Теперь вы можете установить новый пароль.';
            this.messageType = 'success';
            this.step = 3;
            } catch (error) {
            console.log("THERE")
            this.message = error.response?.data?.message || 'Неверный код. Попробуйте еще раз.';
            this.messageType = 'error';
            } finally {
            this.loading = false;
            }
        }
    },
    async changePassword() {
        this.validateNewPassword()
        this.validateConfirmPassword()
      if (!this.isPasswordInvalid) {
        this.loading = true;
        this.message = '';
        
        try {
          await authService.resetPassword(this.email, this.newPassword);
          this.message = 'Пароль успешно изменен. Теперь вы можете войти в аккаунт.';
          this.messageType = 'success';
          
          // Через 2 секунды перенаправляем на страницу входа
          setTimeout(() => {
            this.$router.push('/login');
          }, 2000);
        } catch (error) {
          this.message = error.response?.data?.message || 'Ошибка при изменении пароля. Попробуйте позже.';
          this.messageType = 'error';
        } finally {
          this.loading = false;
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
    async resendResetCode() {
      if (this.resendTimer > 0 || this.loading) return;
      
      this.loading = true;
      this.message = '';
      
      try {
        await authService.sendResetPasswordCode(this.email);
        this.message = 'Код повторно отправлен на ваш email.';
        this.messageType = 'success';
        this.startResendTimer();
      } catch (error) {
        this.message = error.response?.data?.message || 'Ошибка при отправке кода. Попробуйте позже.';
        this.messageType = 'error';
      } finally {
        this.loading = false;
      }
    },
    goBack() {
      this.$router.push('/login');
    }
  }
}
</script>

<style scoped>
.forgot-password-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  padding: 20px;
}

.cont-form {
  width: 30%;
  max-width: 500px;
  background: rgba(26, 32, 44, 0.8);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.2);
}

h1 {
  margin-bottom: 20px;
  color: white;
  font-size: 2.2rem;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
  text-align: center;
}

.instruction {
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

.success-message {
  color: #48bb78;
  margin-top: 15px;
  font-weight: 500;
  text-align: center;
  animation: fadeIn 0.5s;
}

.message {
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

.unselectable {
  user-drag: none; 
  user-select: none;
  -moz-user-select: none;
  -webkit-user-drag: none;
  -webkit-user-select: none;
  -ms-user-select: none;
}

@media (max-width: 900px) {
  .cont-form {
    width: 70%;
  }
}

@media (max-width: 500px) {
  .cont-form {
    width: 90%;
    padding: 30px;
  }
  
  h1 {
    font-size: 1.8rem;
  }
}
</style>