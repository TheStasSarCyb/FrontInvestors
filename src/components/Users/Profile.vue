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
              <h3>{{ investment.projectName }}</h3>
              <span class="investment-amount">${{ investment.amount.toLocaleString() }}</span>
            </div>
            <div class="investment-progress">
              <div class="progress-bar" :style="{ width: investment.progress + '%' }"></div>
            </div>
            <div class="investment-meta">
              <span><i class="fas fa-percentage"></i> {{ investment.return }}% возврат</span>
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
          <button class="action-btn history">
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
              <div class="timeline-date">{{ formatDate(payment.date) }}</div>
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
  </div>
</template>

<script>


export default {
  components: {
    
  },
  mounted() { // ✅ Правильно - mounted вместо onMounted
    const servUserStr = localStorage.getItem("user");
    if (servUserStr) {
      const servUser = JSON.parse(servUserStr);
      this.user.name = servUser.name;
      this.user.email = servUser.email;
      this.user.balance = servUser.balance;
    }
  },
  data() {
    const now = new Date();
    
    return {
      showTopUp: false,
      showWithdraw: false,
      showInvestmentDetails: false,
      selectedInvestment: null,
      user: {
        name: 'Иван Иванов',
        email: 'ivan@example.com',
        balance: 5000
      },
      investments: [
        { 
          id: 1, 
          projectName: 'Эко-энергетика', 
          amount: 1000,
          return: 15.5,
          duration: 12,
          progress: 75,
          description: 'Проект по установке солнечных панелей в жилых районах города. Цель - снизить потребление традиционной энергии на 30% в течение 3 лет. Проект уже реализован в 5 районах, охватывая более 10 000 домохозяйств.',
          startDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() - 3, 1)),
          endDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() + 9, 1)),
          paymentInterval: 30,
          totalPayments: 12,
          paymentsMade: 3
        },
        { 
          id: 2, 
          projectName: 'Технологический стартап', 
          amount: 2000,
          return: 22.0,
          duration: 18,
          progress: 45,
          description: 'Разработка инновационной платформы для удаленной работы с использованием технологий AI. Проект находится на стадии тестирования, первые результаты уже показывают рост производительности на 40% у тестовых компаний.',
          startDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() - 2, 1)),
          endDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() + 16, 1)),
          paymentInterval: 30,
          totalPayments: 18,
          paymentsMade: 2
        },
        { 
          id: 3, 
          projectName: 'Недвижимость', 
          amount: 1500,
          return: 12.5,
          duration: 24,
          progress: 90,
          description: 'Строительство жилого комплекса бизнес-класса в центре города. Проект включает 150 квартир, коммерческие помещения и парковку на 200 машин. На текущий момент завершено 90% строительства.',
          startDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() - 22, 1)),
          endDate: this.formatDateForInput(new Date(now.getFullYear(), now.getMonth() + 2, 1)),
          paymentInterval: 30,
          totalPayments: 24,
          paymentsMade: 22
        }
      ]
    }
  },
  computed: {
    timeLeft() {
      if (!this.selectedInvestment) return '';
      
      const endDate = this.parseDate(this.selectedInvestment.endDate);
      const now = new Date();
      
      if (now > endDate) {
        return 'Проект завершен';
      }
      
      // Упрощенный расчет времени
      const months = this.selectedInvestment.duration - this.selectedInvestment.paymentsMade;
      return `${months} мес.`;
    },
    
    nextPaymentAmount() {
      if (!this.selectedInvestment) return 0;
      
      // Рассчитываем сумму следующей выплаты (ежемесячный доход)
      const monthlyReturn = (this.selectedInvestment.amount * (this.selectedInvestment.return / 100)) / 12;
      return Math.round(monthlyReturn * 100) / 100;
    },
    
    nextPaymentDate() {
      if (!this.selectedInvestment) return '';
      
      const startDate = this.parseDate(this.selectedInvestment.startDate);
      const nextPaymentMonth = startDate.getMonth() + this.selectedInvestment.paymentsMade + 1;
      const nextPaymentYear = startDate.getFullYear() + Math.floor(nextPaymentMonth / 12);
      const month = nextPaymentMonth % 12;
      
      const nextDate = new Date(nextPaymentYear, month, 1);
      return this.formatDateToRussian(nextDate);
    },
    
    paymentSchedule() {
      if (!this.selectedInvestment) return [];
      
      const schedule = [];
      const startDate = this.parseDate(this.selectedInvestment.startDate);
      const totalPayments = this.selectedInvestment.totalPayments;
      const paymentsMade = this.selectedInvestment.paymentsMade;
      
      // Рассчитываем сумму одной выплаты
      const paymentAmount = this.selectedInvestment.amount * (1 + this.selectedInvestment.return / 100) / totalPayments;
      
      for (let i = 0; i < totalPayments; i++) {
        const paymentMonth = startDate.getMonth() + i;
        const paymentYear = startDate.getFullYear() + Math.floor(paymentMonth / 12);
        const month = paymentMonth % 12;
        
        const paymentDate = new Date(paymentYear, month, 1);
        schedule.push({
          date: paymentDate,
          amount: Math.round(paymentAmount * 100) / 100,
          paid: i < paymentsMade
        });
      }
      
      return schedule;
    },
    
    currentPaymentIndex() {
      if (!this.selectedInvestment) return -1;
      return this.selectedInvestment.paymentsMade;
    }
  },
  
  methods: {
    usersDataImport(servUser){
      console.log("HERE")
      this.user.name = servUser.name
      this.user.email = serverUser.email
      this.user.balance = serverUser.balance
    },

    formatDateForInput(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      return `${year}-${month}-01`;
    },
    
    parseDate(dateString) {
      const [year, month] = dateString.split('-');
      return new Date(parseInt(year), parseInt(month) - 1, 1);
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
      this.showTopUp = true
    },
    showWithdrawModal() {
      this.showWithdraw = true
    },
    goToProjects() {
      this.$router.push('/projects')
    },
    logout() {
      // Очищаем данные пользователя
      localStorage.removeItem('user')
      
      // Показываем сообщение
      alert('Вы успешно вышли из аккаунта')
      
      // Перенаправляем на страницу входа
      this.$router.push('/login')
    },
    openInvestmentDetails(investment) {
      this.selectedInvestment = investment
      this.showInvestmentDetails = true
    },
    closeInvestmentDetails() {
      this.showInvestmentDetails = false
      this.selectedInvestment = null
    },
    goToProject(projectId) {
      this.closeInvestmentDetails()
      this.$router.push(`/projects/${projectId}`)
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
}

/* Для иконок Font Awesome */
i {
  transition: all 0.2s ease;
}
</style>