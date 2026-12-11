<!-- TransactionHistoryModal.vue -->
<template>
  <div class="modal-overlay" @click="close">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>История транзакций</h2>
        <button @click="close" class="close-btn">&times;</button>
      </div>

      <div v-if="loading" class="loading-state">
        <i class="fas fa-spinner fa-spin"></i> Загрузка...
      </div>
      <div v-else-if="error" class="error-state">
        <i class="fas fa-exclamation-triangle"></i> {{ error }}
      </div>
      <div v-else-if="transactions.length === 0" class="empty-state">
        <i class="fas fa-exchange-alt"></i>
        <p>Нет транзакций</p>
      </div>
      <div v-else class="transactions-list">
        <div v-for="tx in transactions" :key="tx.id" class="transaction-item">
          <div class="transaction-header">
            <h3>
              {{ 
                tx.type === 'deposit' ? 'Пополнение' :
                tx.type === 'withdraw' ? 'Вывод' :
                tx.type === 'buyProject' ? 'Инвестиция в проект' :
                tx.type === 'fromProject' ? 'Проценты с проекта' :
                tx.type === 'referralBonus' ? 'Реферальный бонус' :
                'Неизвестно'
              }}
            </h3>
          </div>
          <div class="transaction-info">
            <div class="info-row">
              <span class="label">Email:</span>
              <span class="value">{{ tx.email }}</span>
            </div>
            <div class="info-row" v-if="tx.phone">
              <span class="label">Телефон:</span>
              <span class="value">{{ tx.phone }}</span>
            </div>
            <div class="info-row">
              <span class="label">Сумма:</span>
              <span class="value">${{ tx.amount.toLocaleString() }}</span>
            </div>
            <div class="info-row">
              <span class="label">Дата:</span>
              <span class="value">{{ formatDate(tx.created_at) }}</span>
            </div>
            <div class="info-row" v-if="tx.project_id && tx.project_id !== -1">
              <span class="label">Название проекта:</span>
              <span class="value">{{ tx.projectName }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import user from '../../services/user';

export default {
  props: {
    userId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      transactions: [],
      loading: true,
      error: null
    };
  },
  async mounted() {
    await this.loadTransactions();
  },
  methods: {
    async loadTransactions() {
      try {
        const response = await user.getUserTransactions(this.userId);
        this.transactions = response.data || [];
      } catch (err) {
        this.error = 'Не удалось загрузить транзакции';
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    formatDate(dateString) {
      if (!dateString) return '—';
      const date = new Date(dateString);
      return isNaN(date) ? '—' : date.toLocaleDateString('ru-RU');
    },
    close() {
      this.$emit('close');
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 3000;
}

.modal-content {
  background: #1a202c;
  border-radius: 16px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  border: 1px solid rgba(72, 187, 120, 0.2);
  backdrop-filter: blur(10px);
}

.modal-header {
  padding: 20px 30px;
  border-bottom: 1px solid rgba(72, 187, 120, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  color: white;
  margin: 0;
  font-size: 1.5rem;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 24px;
  cursor: pointer;
  transition: color 0.3s;
}

.close-btn:hover {
  color: white;
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1rem;
}

.loading-state i, .error-state i, .empty-state i {
  font-size: 24px;
  margin-bottom: 10px;
  color: #48bb78;
}

.error-state {
  color: #e53e3e;
}

.empty-state {
  color: rgba(255, 255, 255, 0.5);
}

.transactions-list {
  padding: 20px 30px;
}

.transaction-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 15px;
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.transaction-header h3 {
  color: white;
  margin: 0;
  font-size: 1.3rem;
}

.transaction-info {
  margin-top: 15px;
}

.info-row {
  display: flex;
  margin-bottom: 10px;
}

.label {
  width: 150px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

.value {
  color: white;
  flex: 1;
}
</style>