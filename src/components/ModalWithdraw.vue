<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <span class="close-btn" @click="$emit('close')">&times;</span>
      <h2>Вывод средств</h2>
      
      <div class="balance-info">
        <p>Доступно для вывода: <span class="balance-amount">${{ availableBalance }}</span></p>
      </div>
      
      <div class="withdraw-form">
        <div class="form-group">
          <label>Сумма вывода ($)</label>
          <input 
            type="number" 
            v-model="withdrawAmount" 
            placeholder="Введите сумму"
            min="1"
            :max="availableBalance"
          >
          <div class="max-amount" @click="setMaxAmount">Максимум</div>
        </div>
        
        <div class="form-group">
          <label>Реквизиты</label>
          <select v-model="selectedAccount">
            <option v-for="account in userAccounts" :key="account.id" :value="account">
              {{ account.type }} •••• {{ account.last4 }}
            </option>
            <option value="new">+ Добавить новый аккаунт</option>
          </select>
        </div>
        
        <div v-if="selectedAccount === 'new'" class="new-account-form">
          <div class="form-group">
            <label>Тип аккаунта</label>
            <select v-model="newAccount.type">
              <option value="bank">Банковский счет</option>
              <option value="crypto">Криптокошелек</option>
              <option value="sbp">СБП</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>{{ newAccount.type === 'bank' ? 'Номер счета' : newAccount.type === 'crypto' ? 'Адрес кошелька' : 'Номер телефона' }}</label>
            <input type="text" v-model="newAccount.details" placeholder="Введите реквизиты">
          </div>
        </div>
        
        <div class="fee-info">
          <p>Комиссия: ${{ withdrawalFee }} ({{ feePercentage }}%)</p>
          <p class="total">Итого к получению: ${{ totalAmount }}</p>
        </div>
        
        <button class="submit-btn" @click="processWithdraw">Запросить вывод</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      availableBalance: 5000,
      withdrawAmount: '',
      selectedAccount: null,
      userAccounts: [
        { id: 1, type: 'Банковская карта', last4: '4242' },
        { id: 2, type: 'Криптокошелек', last4: 'aBcD' }
      ],
      newAccount: {
        type: 'bank',
        details: ''
      },
      feePercentage: 2.5
    }
  },
  computed: {
    withdrawalFee() {
      return this.withdrawAmount ? (this.withdrawAmount * this.feePercentage / 100).toFixed(2) : 0;
    },
    totalAmount() {
      return this.withdrawAmount ? (this.withdrawAmount - this.withdrawalFee).toFixed(2) : 0;
    }
  },
  mounted() {
    if (this.userAccounts.length > 0) {
      this.selectedAccount = this.userAccounts[0];
    }
  },
  methods: {
    setMaxAmount() {
      this.withdrawAmount = this.availableBalance;
    },
    processWithdraw() {
      if (!this.withdrawAmount || this.withdrawAmount <= 0) {
        alert('Введите корректную сумму');
        return;
      }
      
      if (this.withdrawAmount > this.availableBalance) {
        alert('Сумма превышает доступный баланс');
        return;
      }
      
      const account = this.selectedAccount === 'new' ? this.newAccount : this.selectedAccount;
      alert(`Запрос на вывод $${this.withdrawAmount} отправлен!\nСредства будут зачислены на ${account.type}`);
      this.$emit('close');
    }
  }
}
</script>

<style scoped>
/* Используем те же стили, что и в ModalTopUp.vue для consistency */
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
  /* Убираем overflow: scroll из overlay */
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

.max-amount {
  text-align: right;
  color: #48bb78;
  cursor: pointer;
  margin-top: 5px;
  font-size: 14px;
  transition: opacity 0.2s;
}

.max-amount:hover {
  opacity: 0.8;
}

.new-account-form {
  background: rgba(72, 187, 120, 0.05);
  padding: 15px;
  border-radius: 10px;
  margin-top: 15px;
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
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
  background: linear-gradient(135deg, #38a169 0%, #2b7a52 100%);
}

/* Адаптивность для мобильных устройств */
@media (max-width: 768px) {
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
  
  .form-group {
    margin-bottom: 15px;
  }
  
  input, select {
    padding: 12px;
    font-size: 16px;
  }
  
  .submit-btn {
    padding: 14px;
    font-size: 16px;
  }
}
</style>