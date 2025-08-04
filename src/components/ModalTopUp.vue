<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <span class="close-btn" @click="$emit('close')">&times;</span>
      <h2>Пополнение баланса</h2>
      
      <div class="amount-selector">
        <button 
          v-for="amount in quickAmounts" 
          :key="amount"
          @click="selectAmount(amount)"
          :class="{ 'active': selectedAmount === amount }"
        >
          ${{ amount }}
        </button>
      </div>
      
      <div class="custom-amount">
        <input 
          type="number" 
          v-model="customAmount" 
          placeholder="Своя сумма"
          min="1"
          @input="validateAmount"
          @blur="validateAmount"
          :class="{ 'input-error': amountError }"
        >
        <div v-if="amountError" class="error-message">{{ amountError }}</div>
      </div>
      
      <div class="payment-methods">
        <h3>Выберите способ оплаты:</h3>
        <div class="method" 
             v-for="method in paymentMethods" 
             :key="method.id"
             @click="selectMethod(method.id)"
             :class="{ 'selected': selectedMethod === method.id }">
          <span>{{ method.name }}</span>
        </div>
      </div>
      
      <!-- Реквизиты для банковской карты -->
      <div v-if="selectedMethod === 'card'" class="payment-details">
        <div class="form-group">
          <label>Номер карты</label>
          <input 
            type="text" 
            v-model="cardNumber" 
            placeholder="XXXX XXXX XXXX XXXX"
            @input="formatCardNumber"
            @blur="validateCardNumber"
            maxlength="19"
            :class="{ 'input-error': cardNumberError }"
          >
          <div v-if="cardNumberError" class="error-message">{{ cardNumberError }}</div>
        </div>
        
        <div class="card-details-grid">
          <div class="form-group">
            <label>Срок действия</label>
            <div class="card-expiry">
              <input 
                type="text" 
                v-model="cardExpiry" 
                placeholder="MM/YY"
                @input="formatCardExpiry"
                @blur="validateCardExpiry"
                maxlength="5"
                :class="{ 'input-error': cardExpiryError }"
              >
            </div>
            <div v-if="cardExpiryError" class="error-message">{{ cardExpiryError }}</div>
          </div>
          
          <div class="form-group">
            <label>CVV</label>
            <input 
              type="password" 
              v-model="cardCVV" 
              placeholder="XXX"
              @input="validateCardCVV"
              @blur="validateCardCVV"
              maxlength="3"
              :class="{ 'input-error': cardCVVError }"
            >
            <div v-if="cardCVVError" class="error-message">{{ cardCVVError }}</div>
          </div>
        </div>
      </div>
      
      <!-- Реквизиты для криптокошелька -->
      <div v-if="selectedMethod === 'crypto'" class="payment-details">
        <div class="form-group">
          <label>Адрес кошелька</label>
          <input 
            type="text" 
            v-model="cryptoAddress" 
            placeholder="Введите адрес кошелька"
            @input="validateCryptoAddress"
            @blur="validateCryptoAddress"
            :class="{ 'input-error': cryptoAddressError }"
          >
          <div v-if="cryptoAddressError" class="error-message">{{ cryptoAddressError }}</div>
        </div>
        
        <div class="crypto-warning">
          <i class="fas fa-exclamation-triangle"></i>
          <p>Убедитесь, что вы используете правильную сеть для перевода. Неправильная сеть может привести к потере средств.</p>
        </div>
      </div>
      
      <!-- Реквизиты для СБП -->
      <div v-if="selectedMethod === 'sbp'" class="payment-details">
        <div class="form-group">
          <label>Номер телефона</label>
          <input 
            type="tel" 
            v-model="sbpPhone" 
            placeholder="+7 (XXX) XXX-XX-XX"
            @input="formatSbpPhone"
            @blur="validateSbpPhone"
            maxlength="18"
            :class="{ 'input-error': sbpPhoneError }"
          >
          <div v-if="sbpPhoneError" class="error-message">{{ sbpPhoneError }}</div>
        </div>
        
        <div class="form-group">
          <label>Выберите банк</label>
          <select 
            v-model="sbpBank" 
            @change="validateSbpBank"
            :class="{ 'input-error': sbpBankError }"
          >
            <option value="">Выберите банк</option>
            <option v-for="bank in sbpBanks" :key="bank.id" :value="bank.id">
              {{ bank.name }}
            </option>
          </select>
          <div v-if="sbpBankError" class="error-message">{{ sbpBankError }}</div>
        </div>
      </div>
      
      <button 
        class="submit-btn" 
        :disabled="isFormInvalid"
        @click="processTopUp"
      >
        Пополнить ${{ finalAmount }}
      </button>
      
      <div v-if="successMessage" class="success-message">
        {{ successMessage }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      selectedAmount: 100,
      customAmount: '',
      selectedMethod: 'card',
      quickAmounts: [50, 100, 250, 500, 1000],
      paymentMethods: [
        { id: 'card', name: 'Банковская карта' },
        { id: 'crypto', name: 'Криптовалюта' },
        { id: 'sbp', name: 'СБП' }
      ],
      sbpBanks: [
        { id: 'sberbank', name: 'Сбербанк' },
        { id: 'tinkoff', name: 'Тинькофф' },
        { id: 'vtb', name: 'ВТБ' },
        { id: 'alfabank', name: 'Альфа-Банк' },
        { id: 'raiffeisen', name: 'Райффайзенбанк' },
        { id: 'gazprombank', name: 'Газпромбанк' }
      ],
      
      // Реквизиты
      cardNumber: '',
      cardExpiry: '',
      cardCVV: '',
      cryptoAddress: '',
      sbpPhone: '',
      sbpBank: '',
      
      // Ошибки
      amountError: '',
      cardNumberError: '',
      cardExpiryError: '',
      cardCVVError: '',
      cryptoAddressError: '',
      sbpPhoneError: '',
      sbpBankError: '',
      
      // Статус
      successMessage: ''
    }
  },
  computed: {
    finalAmount() {
      return this.customAmount ? Number(this.customAmount) : this.selectedAmount
    },
    isFormInvalid() {
      return !!this.amountError || 
             (this.selectedMethod === 'card' && (!!this.cardNumberError || !!this.cardExpiryError || !!this.cardCVVError)) ||
             (this.selectedMethod === 'crypto' && !!this.cryptoAddressError) ||
             (this.selectedMethod === 'sbp' && (!!this.sbpPhoneError || !!this.sbpBankError));
    }
  },
  methods: {
    selectAmount(amount) {
      this.selectedAmount = amount;
      this.customAmount = '';
      this.validateAmount();
    },
    
    selectMethod(methodId) {
      this.selectedMethod = methodId;
      // Сброс ошибок при смене метода
      this.resetErrors();
    },
    
    resetErrors() {
      this.amountError = '';
      this.cardNumberError = '';
      this.cardExpiryError = '';
      this.cardCVVError = '';
      this.cryptoAddressError = '';
      this.sbpPhoneError = '';
      this.sbpBankError = '';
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
      
      this.cardNumber = formattedValue.substring(0, 19);
      this.validateCardNumber();
    },
    
    validateCardNumber() {
      const cardNumber = this.cardNumber.replace(/\s/g, '');
      
      if (!cardNumber) {
        this.cardNumberError = 'Введите номер карты';
        return false;
      }
      
      if (cardNumber.length < 16) {
        this.cardNumberError = 'Номер карты должен содержать 16 цифр';
        return false;
      }
      
      // Проверка Луна
      if (!this.validateLuhn(cardNumber)) {
        this.cardNumberError = 'Некорректный номер карты';
        return false;
      }
      
      this.cardNumberError = '';
      return true;
    },
    
    validateLuhn(cardNumber) {
      let sum = 0;
      let shouldDouble = false;
      
      for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i));
        
        if (shouldDouble) {
          digit *= 2;
          if (digit > 9) {
            digit -= 9;
          }
        }
        
        sum += digit;
        shouldDouble = !shouldDouble;
      }
      
      return sum % 10 === 0;
    },
    
    // Валидация срока действия карты
    formatCardExpiry() {
      let value = this.cardExpiry.replace(/\D/g, '');
      
      if (value.length > 2) {
        this.cardExpiry = value.substring(0, 2) + '/' + value.substring(2, 4);
      } else {
        this.cardExpiry = value;
      }
      
      this.validateCardExpiry();
    },
    
    validateCardExpiry() {
      const expiry = this.cardExpiry.replace(/\D/g, '');
      
      if (!expiry) {
        this.cardExpiryError = 'Введите срок действия';
        return false;
      }
      
      if (expiry.length !== 4) {
        this.cardExpiryError = 'Некорректный формат (MM/YY)';
        return false;
      }
      
      const month = parseInt(expiry.substring(0, 2));
      const year = parseInt('20' + expiry.substring(2, 4));
      
      if (month < 1 || month > 12) {
        this.cardExpiryError = 'Некорректный месяц';
        return false;
      }
      
      const today = new Date();
      const expiryDate = new Date(year, month, 1);
      
      if (expiryDate < today) {
        this.cardExpiryError = 'Срок действия истек';
        return false;
      }
      
      this.cardExpiryError = '';
      return true;
    },
    
    // Валидация CVV
    validateCardCVV() {
      if (!this.cardCVV) {
        this.cardCVVError = 'Введите CVV';
        return false;
      }
      
      if (this.cardCVV.length < 3) {
        this.cardCVVError = 'CVV должен содержать 3 цифры';
        return false;
      }
      
      this.cardCVVError = '';
      return true;
    },
    
    // Валидация криптокошелька
    validateCryptoAddress() {
      if (!this.cryptoAddress) {
        this.cryptoAddressError = 'Введите адрес кошелька';
        return false;
      }
      
      // Простая проверка формата (начинается с 1, 3 или 0x)
      if (!/^[13][a-km-zA-HJ-NP-Z0-9]{25,34}$|^(0x)?[a-fA-F0-9]{40}$/.test(this.cryptoAddress)) {
        this.cryptoAddressError = 'Некорректный адрес кошелька';
        return false;
      }
      
      this.cryptoAddressError = '';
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
      
      this.sbpPhone = formattedValue;
      this.validateSbpPhone();
    },
    
    validateSbpPhone() {
      const phone = this.sbpPhone.replace(/\D/g, '');
      
      if (!phone) {
        this.sbpPhoneError = 'Введите номер телефона';
        return false;
      }
      
      if (phone.length !== 11 || !phone.startsWith('7')) {
        this.sbpPhoneError = 'Некорректный номер телефона';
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
    
    processTopUp() {
      // Валидация всех полей
      this.validateAmount();
      
      if (this.selectedMethod === 'card') {
        this.validateCardNumber();
        this.validateCardExpiry();
        this.validateCardCVV();
      } else if (this.selectedMethod === 'crypto') {
        this.validateCryptoAddress();
      } else if (this.selectedMethod === 'sbp') {
        this.validateSbpPhone();
        this.validateSbpBank();
      }
      
      // Проверка на наличие ошибок
      if (this.isFormInvalid) {
        return;
      }
      
      // Эмуляция процесса пополнения
      this.successMessage = `Пополнение на $${this.finalAmount} обрабатывается...`;
      
      // Здесь будет запрос к API
      console.log('Пополнение:', {
        amount: this.finalAmount,
        method: this.selectedMethod,
        details: this.getPaymentDetails()
      });
      
      // Имитация успешного пополнения через 2 секунды
      setTimeout(() => {
        this.successMessage = `Баланс успешно пополнен на $${this.finalAmount}!`;
        
        // Через 1.5 секунды закрываем модальное окно
        setTimeout(() => {
          this.$emit('close');
        }, 1500);
      }, 2000);
    },
    
    getPaymentDetails() {
      switch (this.selectedMethod) {
        case 'card':
          return {
            cardNumber: this.cardNumber.replace(/\s/g, ''),
            expiry: this.cardExpiry,
            last4: this.cardNumber.replace(/\s/g, '').slice(-4)
          };
        case 'crypto':
          return {
            address: this.cryptoAddress
          };
        case 'sbp':
          return {
            phone: this.sbpPhone.replace(/\D/g, ''),
            bank: this.sbpBanks.find(b => b.id === this.sbpBank)?.name
          };
        default:
          return {};
      }
    }
  }
}
</script>

<style scoped>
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

.amount-selector {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

button {
  padding: 12px;
  background: #2d3748;
  border: 2px solid #4a5568;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

button:hover {
  background: #4a5568;
  transform: translateY(-2px);
}

button.active {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  border-color: #48bb78;
}

.custom-amount {
  margin: 20px 0;
}

.custom-amount input {
  width: 100%;
  padding: 14px;
  background: #2d3748;
  border: 2px solid #4a5568;
  border-radius: 8px;
  color: white;
  font-size: 16px;
}

.custom-amount input:focus {
  outline: none;
  border-color: #48bb78;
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

.payment-methods {
  margin: 25px 0;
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
  background: #4a5568;
}

.method.selected {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  border-color: #48bb78;
}

.payment-details {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #e2e8f0;
  font-weight: 500;
}

input, select {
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

.card-details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.card-expiry {
  display: flex;
}

.card-expiry input {
  flex: 1;
}

.crypto-warning {
  background: rgba(229, 62, 62, 0.1);
  border-left: 3px solid #e53e3e;
  border-radius: 4px;
  padding: 12px 15px;
  margin-top: 10px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.crypto-warning i {
  color: #e53e3e;
  margin-top: 3px;
}

.crypto-warning p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0;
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

/* Адаптивность */
@media (max-width: 480px) {
  input, button {
    max-width: 100%;
  }
  
  h2 {
    font-size: 24px;
  }
}
</style>