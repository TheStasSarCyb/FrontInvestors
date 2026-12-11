
<template>
  <div class="profile-container">
    <!-- Кнопка выхода -->
    <button class="logout-btn" @click="logout">
      <span>Выйти</span>
    </button>
    <div class="profile-header">
      <div class="avatar">
        <span>{{ user.name.charAt(0) }}</span>
      </div>
      <h1>Личный кабинет</h1>
      <p class="welcome-text">Добро пожаловать, <strong>{{ user.name }}</strong></p>
    </div>
    <div class="profile-grid">
      <!-- Блок информации о пользователе -->
      <div class="user-card">
        <div class="card-header">
          <h2><i class="fas fa-user-circle"></i> Личная информация</h2>
        </div>
        <div class="user-info">
          <div class="info-item">
            <i class="fas fa-user"></i>
            <span>{{ user.name }}</span>
          </div>
          <div class="info-item">
            <i class="fas fa-envelope"></i>
            <span>{{ user.email }}</span>
          </div>
          <div class="info-item">
            <i class="fab fa-telegram-plane"></i>
            <span v-if="user.tg && user.tg !== 'Не указан'">{{ user.tg }}</span>
            <button v-else @click="showTelegramModal = true" class="add-tg-btn">
              <i class="fas fa-plus"></i> Добавить Telegram
            </button>
          </div>
          <div class="balance-info">
            <div class="balance-label">
              <i class="fas fa-wallet"></i>
              <span>Текущий баланс</span>
            </div>
            <div class="balance-amount">${{ user.balance.toLocaleString() }}</div>
          </div>
        </div>
      </div>
      <!-- Блок инвестиций -->
      <div class="investments-card">
        <div class="card-header">
          <h2><i class="fas fa-chart-line"></i> Ваши инвестиции</h2>
        </div>
        <div class="investments-list" v-if="investments.length > 0">
          <div 
            v-for="investment in investments" 
            :key="investment.id" 
            class="investment-item"
            @click="openInvestmentDetails(investment)"
          >
            <div class="investment-header">
              <h3>{{ investment.name }}</h3>
              <span class="investment-amount">${{ investment.amount.toLocaleString() }}</span>
            </div>
            <div class="investment-progress">
              <div class="progress-bar" :style="{ width: investment.progress + '%' }"></div>
            </div>
            <div class="investment-meta">
              <span><i class="fas fa-percentage"></i> {{ investment.return_rate }}% возврат</span>
              <span><i class="fas fa-clock"></i> {{ investment.duration }} мес.</span>
            </div>
          </div>
        </div>
        <div v-else class="no-investments">
          <i class="fas fa-inbox"></i>
          <p>У вас пока нет активных инвестиций</p>
        </div>
      </div>
      <!-- Блок действий -->
      <div class="actions-card">
        <div class="card-header">
          <h2><i class="fas fa-cog"></i> Действия</h2>
        </div>
        <div class="actions-grid">
          <router-link to="/support" class="action-btn top-up">
            <i class="fas fa-plus-circle"></i>
            <span>Пополнить</span>
          </router-link>
          <router-link to="/support" class="action-btn withdraw" @click="showWithdrawModal">
            <i class="fas fa-minus-circle"></i>
            <span>Вывести</span>
          </router-link>
          <button class="action-btn invest" @click="goToProjects">
            <i class="fas fa-chart-pie"></i>
            <span>Инвестировать</span>
          </button>
          <button class="action-btn history" @click="showHistory = true">
            <i class="fas fa-history"></i>
            <span>История</span>
          </button>
        </div>
      </div>
    </div>
    <!-- Модальные окна -->
    
    <!-- Модальное окно деталей инвестиции -->
    <div class="investment-modal-overlay" v-if="showInvestmentDetails" @click.self="closeInvestmentDetails">
      <div class="investment-modal">
        <span class="close-btn" @click="closeInvestmentDetails">&times;</span>
        <div class="investment-details-header">
          <h2>{{ selectedInvestment?.projectName }}</h2>
          <div class="investment-amount-large">${{ selectedInvestment?.amount.toLocaleString() }}</div>
        </div>
        <div class="investment-stats">
          <div class="stat-item">
            <div class="stat-value">{{ timeLeft }}</div>
            <div class="stat-label">Осталось</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">${{ nextPaymentAmount.toLocaleString() }}</div>
            <div class="stat-label">Следующая выплата</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ nextPaymentDate }}</div>
            <div class="stat-label">Дата выплаты</div>
          </div>
        </div>
        <div class="investment-description">
          <h3><i class="fas fa-info-circle"></i> О проекте</h3>
          <p>{{ selectedInvestment?.description }}</p>
        </div>
        <div class="investment-timeline">
          <h3><i class="fas fa-calendar-alt"></i> График выплат</h3>
          <div class="timeline">
            <div 
              v-for="(payment, index) in paymentSchedule" 
              :key="index" 
              class="timeline-item"
              :class="{ 'past': payment.paid, 'current': index === currentPaymentIndex, 'future': !payment.paid && index > currentPaymentIndex }"
            >
              <div class="timeline-date">{{ formatDateToRussian(payment.date) }}</div>
              <div class="timeline-amount">${{ payment.amount.toLocaleString() }}</div>
              <div class="timeline-status">
                <span v-if="payment.paid" class="status-paid"><i class="fas fa-check-circle"></i> Получено</span>
                <span v-else-if="index === currentPaymentIndex" class="status-next"><i class="fas fa-clock"></i> Следующая</span>
                <span v-else class="status-future"><i class="fas fa-hourglass-start"></i> Ожидается</span>
              </div>
            </div>
          </div>
        </div>
        <div class="investment-footer">
          <button class="action-button view-project" @click="goToProject(selectedInvestment?.id)">
            <i class="fas fa-external-link-alt"></i> Перейти к проекту
          </button>
          <button class="action-button close" @click="closeInvestmentDetails">
            Закрыть
          </button>
        </div>
      </div>
    </div>

    <!-- Модальное окно для добавления Telegram -->
    <div class="telegram-modal-overlay" v-if="showTelegramModal" @click.self="closeTelegramModal">
      <div class="telegram-modal">
        <span class="close-btn" @click="closeTelegramModal">&times;</span>
        <div class="modal-header">
          <h2><i class="fab fa-telegram-plane"></i> Привязать Telegram</h2>
        </div>
        <div class="modal-content">
          <p>Введите ваш никнейм в Telegram (без @):</p>
          <div class="input-group">
            <i class="fas fa-at"></i>
            <input 
              type="text" 
              v-model="newTelegramUsername"
              placeholder="username"
              @input="validateTelegram"
            >
          </div>
          <div v-if="telegramError" class="error-message">{{ telegramError }}</div>
          <div class="hint">
            <i class="fas fa-lightbulb"></i>
            <p>Пример: если ваш Telegram-адрес <code>@john_doe</code>, введите <strong>john_doe</strong></p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeTelegramModal">Отмена</button>
          <button class="btn-primary" @click="saveTelegram" :disabled="!isTelegramValid">Сохранить</button>
        </div>
      </div>
    </div>

    <!-- Модальное окно истории транзакций -->
    <TransactionHistoryModal
      v-if="showHistory"
      :userId="user.id"
      @close="showHistory = false"
    />
  </div>
</template>

<script>
import user from '../../services/user';
import authService from '../../services/authService';
import TransactionHistoryModal from '../../components/Users/TransactionHistoryModal';

export default {
  components: {
    TransactionHistoryModal
  },
  async mounted() {
    const servUserStr = localStorage.getItem("user");
    if (servUserStr) {
      const servUser = JSON.parse(servUserStr);
      this.user.name = servUser.name;
      this.user.email = servUser.email;
      this.user.balance = servUser.balance;
      this.user.id = servUser.id;
      // Инициализируем tg, если есть в данных пользователя
      this.user.tg = servUser.tg || 'Не указан';
    }
    await this.loadData();
  },
  data() {
    const now = new Date();
    
    return {
      showHistory: false,
      showTopUp: false,
      showWithdraw: false,
      showInvestmentDetails: false,
      showTelegramModal: false,
      newTelegramUsername: '',
      telegramError: '',
      selectedInvestment: null,
      user: {
        id: 0,
        name: '',
        email: '',
        balance: 0,
        tg: 'Не указан'
      },
      investments: []
    }
  },
  computed: {
    isTelegramValid() {
      const usernameRegex = /^[a-zA-Z0-9_]{5,32}$/;
      return usernameRegex.test(this.newTelegramUsername) && !this.telegramError;
    },
    timeLeft() {
      if (!this.selectedInvestment || !this.selectedInvestment.date_end) {
        return '';
      }

      const endDate = this.parseDate(this.selectedInvestment.date_end);
      const now = new Date();

      // Если проект уже завершён
      if (now >= endDate) {
        return 'Проект завершён';
      }

      // Разница в днях
      const oneDay = 24 * 60 * 60 * 1000; // миллисекунды в одном дне
      const diffInDays = Math.ceil((endDate - now) / oneDay);

      // Если меньше месяца — показываем дни
      if (diffInDays < 30) {
        return `${diffInDays} дн.`;
      }

      // Иначе — считаем месяцы и остаток дней
      let yearsDiff = endDate.getFullYear() - now.getFullYear();
      let monthsDiff = endDate.getMonth() - now.getMonth();
      let daysDiff = endDate.getDate() - now.getDate();

      // Общее количество месяцев с учётом лет
      let totalMonths = yearsDiff * 12 + monthsDiff;

      // Если дней отрицательные — занимаем один месяц
      if (daysDiff < 0) {
        totalMonths--;
        // Приблизительное количество дней в предыдущем месяце
        const prevMonth = new Date(endDate.getFullYear(), endDate.getMonth() - 1, 0).getDate();
        daysDiff += prevMonth;
      }

      // Форматируем результат
      if (totalMonths === 0) {
        return `${daysDiff} дн.`;
      } else if (daysDiff === 0) {
        return `${totalMonths} мес.`;
      } else {
        return `${totalMonths} мес. ${daysDiff} дн.`;
      }
    },
    
    nextPaymentAmount() {
      if (!this.selectedInvestment) return 0;

      const schedule = this.paymentSchedule;
      const nextPayment = schedule.find(p => p.date >= new Date());

      if (!nextPayment) return 0;

      return nextPayment.amount; // уже включает +инвестицию, если это последняя
    },
    
    paymentSchedule() {
      if (!this.selectedInvestment) return [];

      const investmentDate = this.parseDate(this.selectedInvestment.investment_date);
      const endDate = this.parseDate(this.selectedInvestment.date_end);
      const returnRate = this.selectedInvestment.return_rate || 0;
      const investmentAmount = this.selectedInvestment.amount;

      if (!investmentDate || !endDate) return [];

      // Ежемесячный доход (проценты)
      const monthlyReturn = (investmentAmount * (returnRate / 100)) / 12;
      const regularPayment = Math.round(monthlyReturn * 100) / 100;

      const schedule = [];
      const oneDay = 24 * 60 * 60 * 1000; // миллисекунды
      const intervalMs = 30 * oneDay;     // 30 дней в миллисекундах

      let currentDate = new Date(investmentDate);
      let index = 0;

      // Первая выплата — через 30 дней после инвестиции
      currentDate.setTime(currentDate.getTime() + intervalMs);

      while (currentDate <= endDate && index < 100) {
        const isPast = currentDate < new Date();

        // Проверяем, будет ли следующая выплата после окончания проекта
        const nextDate = new Date(currentDate);
        nextDate.setTime(nextDate.getTime() + intervalMs);
        const isLast = nextDate > endDate;

        let amount = regularPayment;
        if (isLast) {
          amount = regularPayment + investmentAmount; // +возврат капитала
        }

        schedule.push({
          date: new Date(currentDate),
          amount: Math.round(amount * 100) / 100,
          paid: isPast,
          type: isLast ? 'final' : 'regular'
        });

        // Переход к следующей дате
        currentDate.setTime(currentDate.getTime() + intervalMs);
        index++;
      }

      return schedule;
    },
    
    nextPaymentDate() {
      if (!this.selectedInvestment) return '';

      const schedule = this.paymentSchedule;

      // Находим первую выплату, которая ещё в будущем
      const nextPayment = schedule.find(payment => payment.date >= new Date());

      if (!nextPayment) {
        return 'Выплаты завершены';
      }

      return this.formatDateToRussian(nextPayment.date);
    },
    currentPaymentIndex() {
      if (!this.selectedInvestment) return -1;

      const schedule = this.paymentSchedule;
      const now = new Date();

      // Находим индекс первой выплаты в будущем
      for (let i = 0; i < schedule.length; i++) {
        if (schedule[i].date >= now) {
          return i;
        }
      }

      // Если все выплаты уже прошли
      return schedule.length; // или -1, если не нужно подсвечивать
    }
  },
  methods: {
    async loadData(){
      const response = await user.getUsersProjects(this.user.id);
      for (let proj in response.data){
        this.investments.push(response.data[proj]);
      }
    },
    
    validateTelegram() {
      const usernameRegex = /^[a-zA-Z0-9_]{5,32}$/;
      
      if (!this.newTelegramUsername) {
        this.telegramError = 'Никнейм обязателен';
      } else if (!usernameRegex.test(this.newTelegramUsername)) {
        this.telegramError = 'Некорректный формат. Только буквы, цифры и подчеркивание (5-32 символа)';
      } else {
        this.telegramError = '';
      }
    },
    
    async saveTelegram() {
      if (!this.isTelegramValid) return;

      try {
        // Здесь должен быть вызов API для сохранения Telegram
        // await user.updateUserTg(this.user.id, this.newTelegramUsername);
        
        // Для демонстрации обновляем локально
        this.user.tg = this.newTelegramUsername;
        
        // Обновляем данные в localStorage
        const userData = JSON.parse(localStorage.getItem('user'));
        userData.tg = this.newTelegramUsername;
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Закрываем модальное окно
        this.closeTelegramModal();
        
        // Показываем сообщение об успехе
        alert('Telegram успешно привязан!');
      } catch (error) {
        this.telegramError = 'Ошибка при сохранении. Попробуйте еще раз.';
      }
    },
    
    openTelegramModal() {
      this.showTelegramModal = true;
      this.newTelegramUsername = '';
      this.telegramError = '';
    },
    
    closeTelegramModal() {
      this.showTelegramModal = false;
      this.newTelegramUsername = '';
      this.telegramError = '';
    },

    formatDateForInput(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      return `${year}-${month}-01`;
    },
    
    parseDate(dateString) {
      if (!dateString) return null;
      const [day, month, year] = dateString.split('-');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    },
    
    formatDate(date) {
      const monthNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 
                          'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
      return `${date.getDate()} ${monthNames[date.getMonth()]}`;
    },
    
    formatDateToRussian(date) {
      const monthNames = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
                          'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
      return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
    },
    
    showTopUpModal() {
      this.showTopUp = true;
    },
    showWithdrawModal() {
      this.showWithdraw = true;
    },
    goToProjects() {
      this.$router.push('/projects');
    },
    async logout() {
      try {
        // Отправляем запрос на выход на сервер
        await authService.logout();
      } catch (error) {
        console.log('Ошибка при выходе:', error);
      } finally {
        // Очищаем данные пользователя
        localStorage.removeItem('user');
        
        // Показываем сообщение
        alert('Вы успешно вышли из аккаунта');
        
        // Перенаправляем на страницу входа
        this.$router.push('/login');
      }
    },
    openInvestmentDetails(investment) {
      this.selectedInvestment = investment;
      this.showInvestmentDetails = true;
    },
    closeInvestmentDetails() {
      this.showInvestmentDetails = false;
      this.selectedInvestment = null;
    },
    goToProject(projectId) {
      this.closeInvestmentDetails();
      this.$router.push(`/projects`);
    }
  }
}
</script>

<style scoped>
/* Все стили остаются без изменений */
.profile-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  min-height: 100vh;
}

/* Кнопка выхода */
.logout-btn {
  position: absolute;
  top: 110px;
  right: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #e53e3e, #c53030);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 10px rgba(229, 62, 62, 0.2);
  z-index: 10;
  font-weight: 500;
}

.logout-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(229, 62, 62, 0.3);
  background: linear-gradient(135deg, #c53030, #9b2c2c);
}

.logout-btn i {
  margin-right: 8px;
}

/* Кнопка добавления Telegram */
.add-tg-btn {
  background: transparent;
  border: none;
  color: #63b3ed;
  cursor: pointer;
  font-size: 0.95rem;
  padding: 0;
  text-decoration: underline;
  transition: color 0.2s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.add-tg-btn:hover {
  color: #4299e1;
}

.add-tg-btn i {
  font-size: 0.9em;
}

/* Заголовок профиля */
.profile-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  padding-top: 90px;
  position: relative;
}

.avatar {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #48bb78, #38a169);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  box-shadow: 0 10px 20px rgba(72, 187, 120, 0.3);
}

.profile-header h1 {
  font-size: 2.2rem;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.welcome-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.2rem;
}

.welcome-text strong {
  color: white;
  font-weight: 600;
}

/* Сетка профиля */
.profile-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 25px;
}

/* Карточки */
.card-header {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.card-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  font-size: 1.4rem;
}

/* Карточка пользователя */
.user-card {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.1);
}

.user-info {
  padding: 25px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  font-size: 1.1rem;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item i {
  color: #48bb78;
  font-size: 1.2rem;
}

.fab.fa-telegram-plane {
  color: #0088cc;
}

.balance-info {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px dashed rgba(255, 255, 255, 0.1);
}

.balance-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.95rem;
  margin-bottom: 8px;
}

.balance-amount {
  font-size: 2.2rem;
  font-weight: 700;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Карточка инвестиций */
.investments-card {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.1);
}

.investments-list {
  padding: 0 20px 20px;
}

.investment-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
  border-left: 4px solid #48bb78;
  cursor: pointer;
}

.investment-item:hover {
  transform: translateX(5px);
  background: rgba(45, 55, 72, 0.7);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.investment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.investment-header h3 {
  font-size: 1.3rem;
  color: white;
}

.investment-amount {
  font-weight: 700;
  color: #48bb78;
  font-size: 1.2rem;
}

.investment-progress {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #48bb78, #38a169);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.investment-meta {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

.investment-meta i {
  margin-right: 5px;
  color: #48bb78;
}

.no-investments {
  padding: 40px 20px;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
}

.no-investments i {
  font-size: 3rem;
  margin-bottom: 15px;
  color: rgba(72, 187, 120, 0.3);
}

/* Карточка действий */
.actions-card {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.1);
  margin-top: 25px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  padding: 20px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 15px;
  border-radius: 12px;
  background: rgba(30, 41, 59, 0.5);
  border: none;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  height: 120px;
}

.action-btn i {
  font-size: 1.8rem;
  margin-bottom: 10px;
}

.action-btn span {
  font-weight: 500;
  font-size: 1.1rem;
}

.action-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.top-up {
  background: linear-gradient(135deg, rgba(72, 187, 120, 0.15), rgba(56, 161, 105, 0.1));
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.top-up i, .top-up span {
  color: #48bb78;
}

.withdraw {
  background: linear-gradient(135deg, rgba(102, 153, 204, 0.15), rgba(51, 122, 183, 0.1));
  border: 1px solid rgba(102, 153, 204, 0.2);
}

.withdraw i, .withdraw span {
  color: #63b3ed;
}

.invest {
  background: linear-gradient(135deg, rgba(144, 197, 231, 0.15), rgba(96, 165, 201, 0.1));
  border: 1px solid rgba(144, 197, 231, 0.2);
}

.invest i, .invest span {
  color: #90c5e7;
}

.history {
  background: linear-gradient(135deg, rgba(206, 147, 216, 0.15), rgba(156, 105, 168, 0.1));
  border: 1px solid rgba(206, 147, 216, 0.2);
}

.history i, .history span {
  color: #cea3d8;
}

/* Модальное окно инвестиции */
.investment-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.investment-modal {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  width: 90%;
  max-width: 800px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 25px;
  font-size: 32px;
  color: #e2e8f0;
  cursor: pointer;
  transition: color 0.2s;
  z-index: 10;
}

.close-btn:hover {
  color: #e53e3e;
}

.investment-details-header {
  padding: 30px;
  background: rgba(72, 187, 120, 0.1);
  border-bottom: 1px solid rgba(72, 187, 120, 0.2);
}

.investment-details-header h2 {
  color: white;
  font-size: 2rem;
  margin-bottom: 10px;
}

.investment-amount-large {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.investment-stats {
  display: flex;
  justify-content: space-around;
  padding: 25px 40px;
  background: rgba(26, 32, 44, 0.6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #48bb78;
  margin-bottom: 8px;
}

.stat-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.95rem;
}

.stat-divider {
  width: 1px;
  height: 60px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0 15px;
}

.investment-description {
  padding: 25px 40px;
}

.investment-description h3 {
  color: white;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
}

.investment-description p {
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.05rem;
}

.investment-timeline {
  padding: 25px 40px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.investment-timeline h3 {
  color: white;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
}

.timeline {
  display: flex;
  overflow-x: auto;
  padding: 10px 0;
  gap: 15px;
}

.timeline-item {
  min-width: 180px;
  padding: 15px;
  border-radius: 10px;
  background: rgba(30, 41, 59, 0.5);
  transition: all 0.3s ease;
}

.timeline-item.past {
  background: rgba(72, 187, 120, 0.15);
  border-left: 3px solid #48bb78;
}

.timeline-item.current {
  background: rgba(72, 187, 120, 0.25);
  border-left: 3px solid #48bb78;
  transform: scale(1.05);
}

.timeline-item.future {
  background: rgba(30, 41, 59, 0.3);
  border-left: 3px solid rgba(72, 187, 120, 0.3);
}

.timeline-date {
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.timeline-amount {
  font-size: 1.3rem;
  font-weight: 700;
  color: #48bb78;
  margin-bottom: 10px;
}

.timeline-status {
  font-size: 0.9rem;
}

.status-paid {
  color: #48bb78;
}

.status-next {
  color: #48bb78;
  font-weight: 600;
}

.status-future {
  color: rgba(255, 255, 255, 0.6);
}

.investment-footer {
  padding: 25px 40px;
  display: flex;
  justify-content: space-between;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.action-button {
  padding: 12px 25px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-size: 1rem;
}

.view-project {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
}

.view-project:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(72, 187, 120, 0.3);
}

.close {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.close:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Модальное окно для Telegram */
.telegram-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.telegram-modal {
  background: #1a202c;
  width: 90%;
  max-width: 500px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  position: relative;
}

.modal-header {
  padding: 25px 30px;
  background: rgba(0, 136, 204, 0.1);
  border-bottom: 1px solid rgba(0, 136, 204, 0.2);
}

.modal-header h2 {
  color: white;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.5rem;
}

.modal-header i {
  color: #0088cc;
}

.modal-content {
  padding: 30px;
}

.modal-content p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.input-group {
  position: relative;
  margin-bottom: 20px;
}

.input-group i {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.1rem;
}

.input-group input {
  width: 92%;
  padding: 15px 15px 15px 15px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
}

.input-group input:focus {
  outline: none;
  border-color: #0088cc;
  box-shadow: 0 0 0 3px rgba(0, 136, 204, 0.2);
}

.error-message {
  color: #e53e3e;
  font-size: 13px;
  margin-top: 6px;
  height: 18px;
  padding-left: 5px;
  text-align: left;
}

.hint {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: rgba(255, 255, 0, 0.1);
  border-left: 4px solid rgba(255, 255, 0, 0.3);
  padding: 12px;
  border-radius: 8px;
  margin-top: 15px;
}

.hint i {
  color: #ecc94b;
  margin-top: 3px;
}

.hint p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.95rem;
  margin: 0;
}

.hint code {
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 6px;
  border-radius: 4px;
  color: #68d391;
  font-family: monospace;
}

.modal-footer {
  padding: 20px 30px;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.btn-cancel {
  padding: 12px 24px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.3);
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancel:hover {
  background: rgba(30, 41, 59, 0.7);
  color: white;
}

.btn-primary {
  padding: 12px 24px;
  background: linear-gradient(90deg, #0088cc, #006699);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 136, 204, 0.3);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

/* Адаптивность */
@media (max-width: 992px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .investment-stats {
    flex-direction: column;
    gap: 20px;
    padding: 25px;
  }
  
  .stat-divider {
    display: none;
  }
}

@media (max-width: 768px) {
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .investment-modal {
    width: 95%;
  }
  
  .investment-modal .close-btn {
    top: 15px;
    right: 15px;
  }
  
  .telegram-modal {
    width: 95%;
  }
}

/* Для иконок Font Awesome */
i {
  transition: all 0.2s ease;
}
</style>