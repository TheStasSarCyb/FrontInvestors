<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <span class="close-btn" @click="$emit('close')">&times;</span>
      <h2>Пополнение баланса</h2>
      
      <div class="balance-info">
        <p>Текущий баланс: <span class="balance-amount">${{ currentBalance }}</span></p>
      </div>
      
      <div class="payment-methods">
        <h3>Способ оплаты</h3>
        <div 
          class="method"
          :class="{ active: selectedMethod === 'card' }"
          @click="selectMethod('card')"
        >
          <div class="method-header">
            <i class="fas fa-credit-card"></i>
            <div class="method-title">Банковская карта</div>
            <div class="checkmark" v-if="selectedMethod === 'card'">
              <i class="fas fa-check"></i>
            </div>
          </div>
          <div class="method-details" v-show="selectedMethod === 'card'">
            <div class="form-group">
              <label>Номер карты</label>
              <input 
                type="text" 
                v-model="cardNumber" 
                @input="formatCardNumber"
                placeholder="0000 0000 0000 0000"
                :class="{ 'input-error': cardNumberError }"
              >
              <div class="error-message" v-if="cardNumberError">{{ cardNumberError }}</div>
            </div>
            
            <div class="card-row">
              <div class="form-group" style="flex: 2;">
                <label>Срок действия</label>
                <input 
                  type="text" 
                  v-model="cardExpiry" 
                  @input="formatCardExpiry"
                  placeholder="ММ/ГГ"
                  :class="{ 'input-error': cardExpiryError }"
                >
                <div class="error-message" v-if="cardExpiryError">{{ cardExpiryError }}</div>
              </div>
              <div class="form-group" style="flex: 1;">
                <label>CVV</label>
                <input 
                  type="password" 
                  v-model="cardCvv" 
                  placeholder="123"
                  :class="{ 'input-error': cardCvvError }"
                >
                <div class="error-message" v-if="cardCvvError">{{ cardCvvError }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div 
          class="method"
          :class="{ active: selectedMethod === 'sbp' }"
          @click="selectMethod('sbp')"
        >
          <div class="method-header">
            <i class="fas fa-mobile-alt"></i>
            <div class="method-title">СБП</div>
            <div class="checkmark" v-if="selectedMethod === 'sbp'">
              <i class="fas fa-check"></i>
            </div>
          </div>
          <div class="method-details" v-show="selectedMethod === 'sbp'">
            <div class="form-group">
              <label>Номер телефона</label>
              <input 
                type="tel" 
                v-model="sbpPhone" 
                @input="formatSbpPhone"
                placeholder="+7 (999) 999-99-99"
                :class="{ 'input-error': sbpPhoneError }"
              >
              <div class="error-message" v-if="sbpPhoneError">{{ sbpPhoneError }}</div>
            </div>
            
            <div class="form-group">
              <label>Банк</label>
              <select v-model="sbpBank" :class="{ 'input-error': sbpBankError }">
                <option value="">Выберите банк</option>
                <option value="sberbank">Сбербанк</option>
                <option value="tinkoff">Тинькофф</option>
                <option value="vtb">ВТБ</option>
                <option value="gazprombank">Газпромбанк</option>
                <option value="alfabank">Альфа-Банк</option>
              </select>
              <div class="error-message" v-if="sbpBankError">{{ sbpBankError }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="amount-section">
        <h3>Сумма пополнения</h3>

        <div class="amount-buttons">
          <button 
            v-for="amount in quickAmounts" 
            :key="amount"
            :class="['amount-btn', { selected: selectedAmount === amount }]"
            @click="selectAmount(amount)"
          >
            ${{ amount }}
          </button>
          <button 
            :class="['amount-btn', { selected: customAmountActive }]"
            @click="selectCustomAmount"
          >
            Своя
          </button>
        </div>
        
        <div class="form-group" v-show="customAmountActive">
          <label>Введите сумму ($)</label>
          <input 
            type="number" 
            v-model="customAmount" 
            placeholder="Введите сумму"
            min="1"
            max="10000"
            @input="validateAmount"
            :class="{ 'input-error': amountError }"
          >
          <div class="error-message" v-if="amountError">{{ amountError }}</div>
        </div>
        
        <div class="fee-info">
          <p>Комиссия: ${{ feeAmount }} ({{ feePercentage }}%)</p>
          <p class="total">Итого к оплате: ${{ totalAmount }}</p>
        </div>
      </div>
      
      <button class="submit-btn" @click="processPayment" :disabled="isFormInvalid">
        Пополнить
      </button>
      
      <div class="success-message" v-if="showSuccess">
        <i class="fas fa-check-circle"></i>
        Пополнение успешно оформлено! Средства зачислены на ваш баланс.
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      currentBalance: 5000,
      selectedMethod: 'card',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      sbpPhone: '',
      sbpBank: '',
      selectedAmount: 100,
      customAmount: '',
      customAmountActive: false,
      quickAmounts: [50, 100, 250, 500, 1000],
      feePercentage: 2.5,
      cardNumberError: '',
      cardExpiryError: '',
      cardCvvError: '',
      sbpPhoneError: '',
      sbpBankError: '',
      amountError: '',
      showSuccess: false
    }
  },
  computed: {
    feeAmount() {
      const amount = this.customAmount || this.selectedAmount;
      return amount ? (amount * this.feePercentage / 100).toFixed(2) : 0;
    },
    totalAmount() {
      const amount = this.customAmount || this.selectedAmount;
      return amount ? (parseFloat(amount) + parseFloat(this.feeAmount)).toFixed(2) : 0;
    },
    isFormInvalid() {
      return !!this.cardNumberError || 
             !!this.cardExpiryError || 
             !!this.cardCvvError || 
             !!this.sbpPhoneError || 
             !!this.sbpBankError || 
             !!this.amountError;
    }
  },
  methods: {
    selectMethod(method) {
      this.selectedMethod = method;
      this.clearErrors();
    },
    
    selectAmount(amount) {
      this.selectedAmount = amount;
      this.customAmount = '';
      this.customAmountActive = false;
      this.validateAmount();
    },
    
    selectCustomAmount() {
      this.customAmountActive = true;
      this.selectedAmount = null;
    },
    
    // Валидация номера карты
    formatCardNumber() {
      let value = this.cardNumber.replace(/\D/g, '');
      let formattedValue = '';
      
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
          formattedValue += ' ';
        }
        formattedValue += value[i];
      }
      
      // Ограничиваем длину
      if (formattedValue.length > 19) {
        formattedValue = formattedValue.substring(0, 19);
      }
      
      this.cardNumber = formattedValue;
      this.validateCardNumber();
    },
    
    validateCardNumber() {
      const number = this.cardNumber.replace(/\s/g, '');
      if (!number) {
        this.cardNumberError = 'Введите номер карты';
        return false;
      }
      
      if (number.length < 16) {
        this.cardNumberError = 'Номер карты должен содержать 16 цифр';
        return false;
      }
      
      // Проверка на валидность (упрощенная)
      if (!/^\d{16}$/.test(number)) {

        this.cardNumberError = 'Некорректный номер карты';
        return false;
      }
      
      this.cardNumberError = '';
      return true;
    },
    
    // Валидация срока действия
    formatCardExpiry() {
      let value = this.cardExpiry.replace(/\D/g, '');
      let formattedValue = '';
      
      if (value.length > 0) {
        formattedValue = value.substring(0, 2);
        if (value.length >= 2) {
          formattedValue += '/' + value.substring(2, 4);
        }
      }
      
      // Ограничиваем длину
      if (formattedValue.length > 5) {
        formattedValue = formattedValue.substring(0, 5);
      }
      
      this.cardExpiry = formattedValue;
      this.validateCardExpiry();
    },
    
    validateCardExpiry() {
      const expiry = this.cardExpiry.replace(/\D/g, '');
      if (!expiry) {
        this.cardExpiryError = 'Введите срок действия';
        return false;
      }
      
      if (expiry.length !== 4) {
        this.cardExpiryError = 'Срок действия должен содержать 4 цифры';
        return false;
      }
      
      const month = parseInt(expiry.substring(0, 2));
      const year = parseInt(expiry.substring(2, 4));
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      
      if (month < 1 || month > 12) {
        this.cardExpiryError = 'Месяц должен быть от 01 до 12';
        return false;
      }
      
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        this.cardExpiryError = 'Срок действия истек';
        return false;
      }
      
      this.cardExpiryError = '';
      return true;
    },
    
    // Валидация CVV
    validateCardCvv() {
      const cvv = this.cardCvv;
      if (!cvv) {
        this.cardCvvError = 'Введите CVV код';
        return false;
      }
      
      if (cvv.length < 3 || cvv.length > 4) {
        this.cardCvvError = 'CVV должен содержать 3-4 цифры';
        return false;
      }
      
      if (!/^\d{3,4}$/.test(cvv)) {
        this.cardCvvError = 'CVV должен содержать только цифры';
        return false;
      }
      
      this.cardCvvError = '';
      return true;
    },
    
    // Валидация СБП
    formatSbpPhone() {
      let value = this.sbpPhone.replace(/\D/g, '');
      let formattedValue = '+7';
      
      if (value.length > 1) {
        formattedValue += ' (' + value.substring(1, 4);
      }
      if (value.length >= 4) {
        formattedValue += ') ' + value.substring(4, 7);
      }
      if (value.length >= 7) {
        formattedValue += '-' + value.substring(7, 9);
      }
      if (value.length >= 9) {
        formattedValue += '-' + value.substring(9, 11);
      }
      
      // Ограничиваем длину
      if (formattedValue.length > 18) {
        formattedValue = formattedValue.substring(0, 18);
      }
      
      this.sbpPhone = formattedValue;
      this.validateSbpPhone();
    },
    
    validateSbpPhone() {
      const phone = this.sbpPhone.replace(/\D/g, '');
      if (!phone) {
        this.sbpPhoneError = 'Введите номер телефона';
        return false;
      }
      
      if (phone.length !== 11) {
        this.sbpPhoneError = 'Номер телефона должен содержать 11 цифр';
        return false;
      }
      
      if (!/^\d{11}$/.test(phone)) {
        this.sbpPhoneError = 'Некорректный формат номера';
        return false;
      }
      
      this.sbpPhoneError = '';
      return true;
    },
    
    validateSbpBank() {
      if (!this.sbpBank) {
        this.sbpBankError = 'Выберите банк';
        return false;
      }
      
      this.sbpBankError = '';
      return true;
    },
    
    // Валидация суммы
    validateAmount() {
      const amount = this.customAmount || this.selectedAmount;
      if (!amount) {
        this.amountError = 'Введите сумму';
        return false;
      }
      
      if (amount < 1) {
        this.amountError = 'Минимальная сумма $1';
        return false;
      }
      
      if (amount > 10000) {
        this.amountError = 'Максимальная сумма $10,000';
        return false;
      }

      
      this.amountError = '';
      return true;
    },
    
    clearErrors() {
      this.cardNumberError = '';
      this.cardExpiryError = '';
      this.cardCvvError = '';
      this.sbpPhoneError = '';
      this.sbpBankError = '';
      this.amountError = '';
    },
    
    processPayment() {
      this.clearErrors();
      
      // Валидация выбранного метода
      if (this.selectedMethod === 'card') {
        this.validateCardNumber();
        this.validateCardExpiry();
        this.validateCardCvv();
      } else if (this.selectedMethod === 'sbp') {
        this.validateSbpPhone();
        this.validateSbpBank();
      }
      
      // Валидация суммы
      this.validateAmount();
      
      // Проверка на ошибки
      if (this.isFormInvalid) {
        return;
      }
      
      // Симуляция процесса оплаты
      this.showSuccess = true;
      
      // Через 2 секунды закрываем модальное окно
      setTimeout(() => {
        this.$emit('close');
      }, 2000);
    }
  }
}
</script>

<style scoped>
/* Используем те же стили, что и в ModalWithdraw.vue для consistency */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  padding: 30px;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  position: relative;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  /* Добавляем ограничение по высоте и прокрутку */
  max-height: 90vh;
  overflow-y: auto;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  font-size: 28px;
  color: #e2e8f0;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #e53e3e;
}

h2 {
  color: white;
  text-align: center;
  margin-bottom: 25px;
  font-size: 28px;
}

.balance-info {
  text-align: center;
  margin-bottom: 25px;
  padding: 15px;
  background: rgba(72, 187, 120, 0.1);
  border-radius: 10px;
  color: #e2e8f0;
}

.balance-amount {
  font-weight: 700;
  color: #48bb78;
  font-size: 1.2em;
}

.payment-methods h3 {
  color: #e2e8f0;
  margin-bottom: 15px;
  font-weight: 500;
}

.method {
  padding: 16px;
  background: #2d3748;
  border-radius: 10px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.method:hover {
  border-color: #48bb78;
}

.method.active {
  border-color: #48bb78;
  background: rgba(72, 187, 120, 0.1);
}

.method-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.method-header i {
  color: #48bb78;
  font-size: 1.2rem;
}

.method-title {
  flex-grow: 1;
  font-weight: 500;
  color: white;
}

.checkmark {
  color: #48bb78;
  font-size: 1.2rem;
}

.method-details {
  margin-top: 15px;
  padding: 15px;
  background: rgba(72, 187, 120, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(72, 187, 120, 0.1);
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #e2e8f0;
  font-weight: 500;
}

input, select {
  box-sizing: border-box;
  width: 100%;
  padding: 14px;
  background: #2d3748;
  border: 2px solid #4a5568;
  border-radius: 8px;
  color: white;
  font-size: 16px;
}

input:focus, select:focus {
  outline: none;
  border-color: #48bb78;
}

.card-row {
  display: flex;
  gap: 10px;
}

.card-row .form-group {
  flex: 1;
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

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

.amount-section {
  margin: 25px 0;
}

.amount-section h3 {
  color: #e2e8f0;
  margin-bottom: 15px;
  font-weight: 500;
}

.amount-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}


.amount-btn {
  padding: 12px 16px;
  background: #2d3748;
  border: 1px solid #4a5568;
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1 1 calc(25% - 10px);
  min-width: 80px;
}

.amount-btn:hover {
  background: #4a5568;
  border-color: #48bb78;
}

.amount-btn.selected {
  background: #48bb78;
  border-color: #48bb78;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(72, 187, 120, 0.2);
}

.fee-info {
  background: rgba(255, 255, 255, 0.05);
  padding: 15px;
  border-radius: 10px;
  margin: 20px 0;
}

.fee-info p {
  margin: 8px 0;
  color: #e2e8f0;
}

.total {
  font-weight: 700;
  color: #48bb78;
  font-size: 1.1em;
}

.submit-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-top: 10px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
  background: linear-gradient(135deg, #38a169 0%, #2b7a52 100%);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.success-message {
  color: #48bb78;
  margin-top: 15px;
  font-weight: 500;
  text-align: center;
  animation: fadeIn 0.5s;
}

.success-message i {
  margin-right: 8px;
}

/* Адаптивность */
@media (max-width: 480px) {
  .modal-content {
    width: 95%;
    padding: 20px;
    max-height: 95vh;
  }
  
  h2 {
    font-size: 24px;
    margin-bottom: 20px;
  }
  
  .close-btn {
    top: 10px;
    right: 15px;
    font-size: 24px;
  }
  
  input, button {
    max-width: 100%;
  }
  
  .card-row {
    flex-direction: column;
  }
  
  .amount-btn {
    flex: 1 1 100%;
  }
}
</style>