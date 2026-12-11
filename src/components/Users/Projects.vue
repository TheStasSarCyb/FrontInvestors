<template>
  <div class="projects-container">
    <div class="projects-header">
      <h1><i class="fas fa-chart-pie"></i> Доступные проекты</h1>
      <p class="projects-subtitle">Выберите проект для инвестирования и начните зарабатывать уже сегодня</p>
      <!-- Фильтры и поиск -->
      <div class="projects-controls">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Поиск проектов..."
            @input="filterProjects"
          >
        </div>
      </div>
    </div>
    <!-- Список проектов -->
    <div class="projects-grid">
      <div 
        v-for="project in filteredProjects" 
        :key="project.id" 
        class="project-card"
        @click="openProjectDetails(project)"
      >
        <div class="project-image" :style="{ backgroundImage: 'url(' + project.image + ')' }">
        </div>
        <div class="project-content">
          <div class="project-meta">
            <span class="project-duration"><i class="fas fa-clock"></i> {{ project.duration }} мес.</span>
            <span class="project-return"><i class="fas fa-percentage"></i> {{ project.returnRate }}%</span>
          </div>
          <h3 class="project-title">{{ project.name }}</h3>
          <p class="project-excerpt">{{ project.description.substring(0, 120) }}...</p>
          <div class="project-stats">
            <div class="stat-item">
              <div class="stat-value">${{ project.minInvestment.toLocaleString() }}</div>
              <div class="stat-label">Мин. сумма</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <div class="stat-value">{{ formatDateToDDMMYYYY(project.created_at) }}</div>
              <div class="stat-label">Старт</div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="filteredProjects.length === 0" class="no-projects">
        <i class="fas fa-folder-open"></i>
        <h3>Проекты не найдены</h3>
        <p>Попробуйте изменить параметры поиска или фильтрации</p>
      </div>
    </div>
    <!-- Модальное окно проекта -->
    <div class="project-modal-overlay" v-if="showProjectDetails" @click.self="closeProjectDetails">
      <div class="project-modal">
        <span class="close-btn" @click="closeProjectDetails">&times;</span>
        <div class="modal-header" :style="{ backgroundImage: 'url(' + selectedProject.image + ')' }">
          <div class="header-overlay"></div>
        </div>
        <div class="modal-content">
          <div class="project-info">
            <h2>{{ selectedProject.name }}</h2>
            <div class="project-meta">
              <span class="project-duration"><i class="fas fa-clock"></i> {{ selectedProject.duration }} месяцев</span>
              <span class="project-return"><i class="fas fa-percentage"></i> {{ selectedProject.returnRate }}% годовых</span>
            </div>
            <div class="project-stats-grid">
              <div class="stat-card">
                <div class="stat-value">${{ selectedProject.minInvestment.toLocaleString() }}</div>
                <div class="stat-label">Минимальная сумма</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ formatDateToDDMMYYYY(selectedProject.created_at) }}</div>
                <div class="stat-label">Дата старта</div>
              </div>
            </div>
            <div class="project-description">
              <h3><i class="fas fa-info-circle"></i> О проекте</h3>
              <p>{{ selectedProject.description }}</p>
              <div class="project-details">
                <div class="detail-item">
                  <h4><i class="fas fa-industry"></i> Отрасль</h4>
                  <p>{{ selectedProject.industry }}</p>
                </div>
                <div class="detail-item">
                  <h4><i class="fas fa-chart-line"></i> Ожидаемая доходность</h4>
                  <p>{{ selectedProject.returnRate }}% годовых ({{Math.round((selectedProject.returnRate / 12) * 100) / 100 }}% ежемесячно)</p>
                </div>
              </div>
            </div>
          </div>
          <div class="investment-calculator">
            <h3><i class="fas fa-calculator"></i> Калькулятор инвестиций</h3>
            <div class="investment-input">
              <label>Сумма инвестиции ($)</label>
              <div class="input-group">
                <input 
                  type="number" 
                  v-model.number="investmentAmount" 
                  :min="selectedProject.minInvestment"
                  @input="calculateReturns"
                >
                <div class="input-buttons">
                  <button @click="setInvestmentAmount(selectedProject.minInvestment)">Мин</button>
                  <button @click="setInvestmentAmount(userBalance)">Макс</button>
                </div>
              </div>
              <div class="input-hint">Минимальная сумма: ${{ selectedProject.minInvestment.toLocaleString() }}</div>
            </div>
            <div class="investment-results">
              <div class="result-item">
                <div class="result-label">Ежемесячный доход</div>
                <div class="result-value">${{ monthlyReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
              </div>
              <div class="result-item">
                <div class="result-label">Доход за весь период</div>
                <div class="result-value">${{ totalReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
              </div>
              <div class="result-item total">
                <div class="result-label">Итого к получению</div>
                <div class="result-value">${{ (investmentAmount + totalReturn).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
              </div>
            </div>
            
            <!-- Сообщение о статусе проекта -->
            <div v-if="!isProjectStarted" class="project-status-warning">
              <i class="fas fa-exclamation-triangle"></i>
              <p>Проект еще не начался. Инвестирование будет доступно после {{ formatDateToDDMMYYYY(selectedProject.created_at) }}</p>
            </div>
            
            <button 
              class="invest-btn" 
              :disabled="!canInvest"
              @click="invest"
              v-if="user_id!=-1"
            >
              <i class="fas fa-paper-plane"></i> {{ isInvesting ? 'Инвестирование...' : `Инвестировать $${investmentAmount.toLocaleString()}` }}
            </button>
            <router-link v-else to="/registration" class="invest-btn">
              <i class="fas fa-paper-plane"></i> Инвестировать ${{ investmentAmount.toLocaleString() }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import adminService from '../../services/adminService';
import user from '../../services/user';
import authService from '../../services/authService'

export default {
  data() {
    return {
      searchQuery: '',
      showProjectDetails: false,
      selectedProject: null,
      investmentAmount: 1000,
      userBalance: -1,
      isInvesting: false,
      user_id: -1,
      projectsList: []
    }
  },
  async created() {
    await this.loadData();
  },
  mounted() {
    // Оборачиваем асинхронную логику в IIFE
    (async () => {
      try {
        const response = await authService.getCurrentUser();
        const servUserStr = response.data;
        if (servUserStr) {
          this.userBalance = servUserStr.balance;
          this.user_id = servUserStr.id;
        }
        console.log(servUserStr, this.user_id);
      } catch (error) {
        console.error("Ошибка при загрузке данных пользователя:", error);
      }
    })();
  },
  computed: {
    // Проверяем, начался ли проект
    isProjectStarted() {
      if (!this.selectedProject || !this.selectedProject.created_at) return true;
      
      const projectStartDate = this.parseDate(this.selectedProject.created_at);
      const now = new Date();
      
      return now >= projectStartDate;
    },
    
    // Проверяем, можно ли инвестировать
    canInvest() {
      return (
        this.isProjectStarted && 
        this.investmentAmount >= (this.selectedProject?.minInvestment || 0) && 
        this.investmentAmount <= this.userBalance && 
        !this.isInvesting &&
        this.user_id !== -1
      );
    },
    
    filteredProjects() {
      let filtered = this.projectsList;
      // Поиск по названию и описанию
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(project => 
          project.name.toLowerCase().includes(query) || 
          project.description.toLowerCase().includes(query) ||
          project.industry.toLowerCase().includes(query)
        );
      }
      return filtered;
    },
    monthlyReturn() {
      if (!this.selectedProject || !this.investmentAmount) return 0;
      return (this.investmentAmount * (this.selectedProject.returnRate / 100)) / 12;
    },
    totalReturn() {
      if (!this.selectedProject || !this.investmentAmount) return 0;
      return this.monthlyReturn * this.selectedProject.duration;
    }
  },
  methods: {
    async loadData(){
      const response = await user.getProjects();
      this.projectsList = response.data;
    },
    
    // Форматирование даты в формате ДД-ММ-ГГГГ по московскому времени
    formatDateToDDMMYYYY(dateString) {
      if (!dateString) return '';
      
      // Создаем объект даты из строки
      const date = this.parseDate(dateString);
      if (!date) return '';
      
      // Получаем компоненты даты в московском часовом поясе
      const options = { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' };
      const moscowDate = new Intl.DateTimeFormat('ru-RU', options).format(date);
      
      // Преобразуем из формата ДД.ММ.ГГГГ в ДД-ММ-ГГГГ
      return moscowDate.replace(/\./g, '-');
    },
    
    // Парсинг даты из разных форматов
    parseDate(dateString) {
      if (!dateString) return null;
      
      // Поддержка формата ДД-ММ-ГГГГ
      if (dateString.includes('-')) {
        const parts = dateString.split('-');
        if (parts.length === 3) {
          // Предполагаем формат ДД-ММ-ГГГГ
          const [day, month, year] = parts;
          return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
      }
      
      // Поддержка формата ДД.ММ.ГГГГ
      if (dateString.includes('.')) {
        const parts = dateString.split('.');
        if (parts.length === 3) {
          // Проверяем, является ли это действительно датой в формате ДД.ММ.ГГГГ
          if (parts[0].length <= 2 && parts[1].length <= 2 && parts[2].length === 4) {
            const [day, month, year] = parts;
            return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          }
        }
      }
      
      // Если это ISO строка или другой формат, используем конструктор Date
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date;
    },
    
    openProjectDetails(project) {
      this.selectedProject = project;
      this.investmentAmount = project.minInvestment;
      this.showProjectDetails = true;
      this.calculateReturns();
    },
    closeProjectDetails() {
      this.showProjectDetails = false;
      this.selectedProject = null;
    },
    filterProjects() {
      // Фильтрация происходит автоматически через computed property
    },
    setInvestmentAmount(amount) {
      this.investmentAmount = Math.max(this.selectedProject.minInvestment, Math.min(amount, this.userBalance));
      this.calculateReturns();
    },
    calculateReturns() {
      // Расчет происходит автоматически через computed properties
    },
    async invest() {
      // Если уже идёт процесс — выходим
      if (this.isInvesting) return;

      // Проверка, начался ли проект
      if (!this.isProjectStarted) {
        alert('Проект еще не начался. Инвестирование будет доступно после ' + this.formatDateToDDMMYYYY(this.selectedProject.created_at));
        return;
      }

      // Проверка суммы
      if (this.investmentAmount < this.selectedProject.minInvestment) {
        alert(`Минимальная сумма инвестиции: $${this.selectedProject.minInvestment}`);
        return;
      }
      if (this.investmentAmount > this.userBalance) {
        alert('Недостаточно средств на балансе');
        return;
      }

      // Устанавливаем состояние "в процессе"
      this.isInvesting = true;

      try {
        console.log('Инвестиция:', {
          projectId: this.selectedProject.id,
          amount: this.investmentAmount,
          user_id: this.user_id
        });

        // Вызываем API
        await user.userNewProject(this.user_id, this.selectedProject.id, this.investmentAmount);

        // Обновляем баланс
        const response = await authService.getCurrentUser();
        const servUserStr = response.data;
        if (servUserStr) {
          this.userBalance = servUserStr.balance;
          this.user_id = servUserStr.id;
        }

        // Можно показать уведомление
        alert(`Инвестиция в размере $${this.investmentAmount.toLocaleString()} успешно оформлена!`);

        // Закрываем модальное окно
        this.closeProjectDetails();

      } catch (error) {
        console.error('Ошибка при инвестировании:', error);
        alert('Произошла ошибка при оформлении инвестиции. Попробуйте ещё раз.');
      } finally {
        // Всегда сбрасываем состояние
        this.isInvesting = false;
      }
    }
  }
}
</script>
<style scoped>
.projects-container {
  padding: 20px;
  padding-top: 90px;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
}
/* Заголовок проектов */
.projects-header {
  margin-bottom: 30px;
}
.projects-header h1 {
  font-size: 2.2rem;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
}
.projects-subtitle {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.1rem;
  margin-bottom: 20px;
}
/* Управление проектами */
.projects-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 25px;
}
.search-box {
  flex: 1;
  min-width: 250px;
  position: relative;
}
.search-box i {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.5);
}
.search-box input {
  padding: 12px 20px 12px 40px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
  transition: all 0.3s;
}
.search-box input:focus {
  outline: none;
  border-color: #48bb78;
  box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.2);
}
/* Сетка проектов */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}
/* Карточка проекта */
.project-card {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.project-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
  border-color: rgba(72, 187, 120, 0.3);
}
.project-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  z-index: 2;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 0.8rem;
}
.project-badge.низкий {
  background: rgba(72, 187, 120, 0.2);
  color: #48bb78;
  border: 1px solid rgba(72, 187, 120, 0.4);
}
.project-badge.средний {
  background: rgba(236, 201, 75, 0.2);
  color: #ecc94b;
  border: 1px solid rgba(236, 201, 75, 0.4);
}
.project-badge.высокий {
  background: rgba(229, 62, 62, 0.2);
  color: #e53e3e;
  border: 1px solid rgba(229, 62, 62, 0.4);
}
.project-badge.large {
  position: static;
  margin: 0;
  padding: 8px 15px;
  font-size: 0.95rem;
  border-radius: 8px;
}
.project-image {
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}
.project-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.7));
}
.project-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 15px;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1;
}
.progress-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  margin-bottom: 5px;
  display: block;
}
.progress-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}
.project-content {
  padding: 20px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.project-meta {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  margin-bottom: 12px;
}
.project-meta i {
  margin-right: 5px;
  color: #48bb78;
}
.project-title {
  color: white;
  font-size: 1.4rem;
  margin-bottom: 10px;
  line-height: 1.3;
  transition: color 0.3s;
}
.project-card:hover .project-title {
  color: #48bb78;
}
.project-excerpt {
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  margin-bottom: 15px;
  flex-grow: 1;
}
.project-stats {
  display: flex;
  justify-content: space-between;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.stat-item {
  text-align: center;
}
.stat-value {
  font-size: 1.3rem;
  font-weight: 700;
  color: #48bb78;
}
.stat-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
}
.stat-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.1);
  margin: auto 0;
}
.no-projects {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.6);
}
.no-projects i {
  font-size: 3rem;
  margin-bottom: 15px;
  color: rgba(72, 187, 120, 0.3);
}
.no-projects h3 {
  color: white;
  margin-bottom: 10px;
}
/* Модальное окно проекта */
.project-modal-overlay {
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
  overflow-y: auto;
  padding: 20px;
}
.project-modal {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  width: 90%;
  max-width: 1100px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  position: relative;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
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
.modal-header {
  height: 300px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}
.header-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.8));
}
.modal-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  padding: 30px;
}
/* Левая часть - информация о проекте */
.project-info {
  display: flex;
  flex-direction: column;
}
.project-info h2 {
  color: white;
  font-size: 2.2rem;
  margin-bottom: 15px;
  line-height: 1.3;
}
.project-info h2 {
  color: white;
  font-size: 2.2rem;
  margin-bottom: 15px;
  line-height: 1.3;
}
.project-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.95rem;
}
.project-meta > span {
  display: flex;
  align-items: center;
  gap: 6px;
}
.project-meta i {
  color: #48bb78;
}
.project-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin-bottom: 25px;
}
.stat-card {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 10px;
  padding: 15px;
}
.stat-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: #48bb78;
  margin-bottom: 5px;
}
.stat-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
}
.project-description {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.project-description h3 {
  color: white;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
}
.project-description p {
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 20px;
  flex-grow: 1;
}
.project-details {
  display: grid;
  grid-template-columns: 1fr;
  gap: 15px;
}
.detail-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 10px;
  padding: 15px;
}
.detail-item h4 {
  color: #48bb78;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
}
.detail-item p {
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.5;
  margin: 0;
}
/* Правая часть - калькулятор инвестиций */
.investment-calculator {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 12px;
  padding: 25px;
  border: 1px solid rgba(72, 187, 120, 0.1);
  display: flex;
  flex-direction: column;
}
.investment-calculator h3 {
  color: white;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
}
.investment-input {
  margin-bottom: 25px;
}
.investment-input label {
  display: block;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}
.input-group {
  display: flex;
  gap: 10px;
}
.input-group input {
  flex: 1;
  padding: 12px 15px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
}
.input-buttons {
  display: flex;
  gap: 8px;
}
.input-buttons button {
  padding: 0 12px;
  background: rgba(72, 187, 120, 0.15);
  border: 1px solid rgba(72, 187, 120, 0.3);
  border-radius: 6px;
  color: #48bb78;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
}
.input-buttons button:hover {
  background: rgba(72, 187, 120, 0.25);
}
.input-hint {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.85rem;
  margin-top: 6px;
  padding-left: 5px;
}
.investment-results {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 25px;
}
.result-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.result-item:last-child {
  border-bottom: none;
}
.result-item.total {
  padding-top: 15px;
  margin-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}
.result-label {
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}
.result-value {
  font-weight: 700;
  color: #48bb78;
  font-size: 1.1rem;
}

/* Предупреждение о статусе проекта */
.project-status-warning {
  background: rgba(229, 62, 62, 0.1);
  border-left: 3px solid #e53e3e;
  border-radius: 4px;
  padding: 12px 15px;
  margin-bottom: 25px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.project-status-warning i {
  color: #e53e3e;
  margin-top: 3px;
}
.project-status-warning p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0;
}

.investment-warning {
  background: rgba(229, 62, 62, 0.1);
  border-left: 3px solid #e53e3e;
  border-radius: 4px;
  padding: 12px 15px;
  margin-bottom: 25px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.investment-warning i {
  color: #e53e3e;
  margin-top: 3px;
}
.investment-warning p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0;
}
.invest-btn {
  padding: 14px 25px;
  background: linear-gradient(135deg, #48bb78, #38a169);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(72, 187, 120, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.invest-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(72, 187, 120, 0.3);
}
.invest-btn:disabled {
  background: rgba(72, 187, 120, 0.3);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
/* Адаптивность */
@media (max-width: 1200px) {
  .modal-content {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 992px) {
  .projects-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
}
@media (max-width: 768px) {
  .projects-grid {
    grid-template-columns: 1fr;
  }
  .modal-content {
    padding: 25px;
  }
  .project-modal {
    width: 95%;
  }
  .project-modal .close-btn {
    top: 15px;
    right: 15px;
  }
}
/* Для иконок Font Awesome */
i {
  transition: all 0.2s ease;
}

/* Добавьте эти стили в раздел адаптивности */

/* Для экранов меньше 1200px - добавляем прокрутку */
@media (max-width: 1200px) {
  .modal-content {
    grid-template-columns: 1fr;
    max-height: 70vh; /* Ограничиваем высоту */
    overflow-y: auto; /* Добавляем прокрутку */
    padding-right: 5px; /* Небольшой отступ для полосы прокрутки */
  }
  
  /* Добавляем небольшой отступ снизу для кнопки */
  .invest-btn {
    margin-bottom: 20px;
  }
}

/* Для экранов меньше 768px (мобильные устройства) */
@media (max-width: 768px) {
  .projects-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    padding: 25px;
    max-height: 80vh; /* Увеличиваем высоту для мобильных */
    overflow-y: auto;
  }
  
  .project-modal {
    width: 95%;
    overflow: visible; /* Разрешаем прокрутку внутри */
  }
  
  .project-modal .close-btn {
    top: 15px;
    right: 15px;
  }
  
  /* Увеличиваем приоритет калькулятора на мобильных */
  .investment-calculator {
    order: 1; /* Показываем калькулятор первым */
    margin-top: 20px;
  }
  
  .project-info {
    order: 2; /* Информация о проекте идет после калькулятора */
  }
}

@media (max-width: 500px){
  .modal-content{
    display: block;
  }

  .project-stats-grid{
    display: block;
  }

  .input-group{
    box-sizing: border-box;
    display: block;
  }

  .project-modal-overlay{
    padding: 0%;
  }
}
</style>