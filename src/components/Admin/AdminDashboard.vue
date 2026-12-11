<template>
  <div class="admin-dashboard">
    <!-- Навигация -->
    <div class="admin-sidebar">
      <div class="admin-header">
        <h2>Админ-панель</h2>
        <button @click="logout" class="logout-btn">
          <i class="fas fa-sign-out-alt"></i> Выйти
        </button>
      </div>
      
      <nav class="admin-nav">
        <button 
          v-for="tab in tabs" 
          :key="tab.name"
          :class="['nav-item', { active: activeTab === tab.name }]"
          @click="switchTab(tab.name)"
        >
          <i :class="tab.icon"></i>
          {{ tab.title }}
        </button>
      </nav>
    </div>

    <!-- Основное содержимое -->
    <div class="admin-content">
      <!-- Заголовок текущей вкладки -->
      <div class="content-header">
        <h1>{{ currentTab.title }}</h1>
        <div class="header-actions">
          <button v-if="currentTab.name === 'news'" @click="openAddNews" class="btn-primary">
            <i class="fas fa-plus"></i> Добавить новость
          </button>
          <button v-if="currentTab.name === 'projects'" @click="openAddProject" class="btn-primary">
            <i class="fas fa-plus"></i> Добавить проект
          </button>
        </div>
      </div>

      <!-- Содержимое вкладок -->
      <div class="tab-content">
        <!-- Индикаторы -->
        <div v-if="loading" class="loading-state">
          <i class="fas fa-spinner fa-spin"></i> Загрузка данных...
        </div>
        <div v-else-if="error" class="error-state">
          <i class="fas fa-exclamation-triangle"></i> {{ error }}
        </div>

        <!-- Вкладка Новости -->
        <div v-else-if="activeTab === 'news'" class="news-tab">
          <div v-if="newsList.length === 0" class="empty-state">
            <i class="fas fa-newspaper"></i>
            <p>Новостей пока нет</p>
          </div>
          <div v-else class="news-list">
            <div v-for="news in newsList" :key="news.id" class="news-item">
              <div class="news-header">
                <h3>{{ news.title }}</h3>
                <div class="news-actions">
                  <button @click="editNews(news)" class="btn-edit">
                    <i class="fas fa-edit"></i> Редактировать
                  </button>
                  <button @click="deleteNews(news.id)" class="btn-delete">
                    <i class="fas fa-trash"></i> Удалить
                  </button>
                </div>
              </div>
              <div class="news-content" v-html="news.content"></div>
              <div class="news-meta">
                <span>Автор: {{ news.author }}</span>
                <div>Дата: {{ formatDate(news.created_at) }}</div>
                <!-- <span v-if="news.is_published" class="status published">Опубликовано</span> -->
                <!-- <span v-else class="status draft">Черновик</span> -->
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка Проекты -->
        <div v-else-if="activeTab === 'projects'" class="projects-tab">
          <div v-if="projectsList.length === 0" class="empty-state">
            <i class="fas fa-chart-line"></i>
            <p>Проектов пока нет</p>
          </div>
          <div v-else class="projects-list">
            <div v-for="project in projectsList" :key="project.id" class="project-item">
              <div class="project-header">
                <h3>{{ project.name }}</h3>
                <div class="project-actions">
                  <button @click="editProject(project)" class="btn-edit">
                    <i class="fas fa-edit"></i> Редактировать
                  </button>
                  <button v-if="project.is_active == 1" @click="deleteProject(project.id)" class="btn-delete">
                    <i class="fas fa-trash"></i> В архив
                  </button>
                  <button v-else @click="activeProject(project.id)" class="btn-edit">
                    <i class="fas fa-edit"></i> Из архива
                  </button>
                </div>
              </div>

              <div class="project-info">
                <div class="info-row">
                  <span class="label">ID проекта:</span>
                  <span class="value">{{ project.id }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Описание:</span>
                  <span class="value">{{ project.description }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Отрасль:</span>
                  <span class="value">{{ project.industry }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Доходность:</span>
                  <span class="value">{{ project.returnRate }}%</span>
                </div>
                <div class="info-row">
                  <span class="label">Срок:</span>
                  <span class="value">{{ project.duration }} месяцев</span>
                </div>
                <div class="info-row">
                  <span class="label">Мин. инвестиция:</span>
                  <span class="value">${{ project.minInvestment }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Дата старта:</span>
                  <span class="value">{{ formatDate(project.created_at) }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Статус:</span>
                  <span class="value" :class="{ 'active': project.is_active == 1, 'inactive': project.is_active == 0 }">
                    {{ project.is_active == 1 ? 'Активен' : 'Не активен' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка Пользователи -->
        <div v-else-if="activeTab === 'users'" class="users-tab">
          <div v-if="usersList.length === 0" class="empty-state">
            <i class="fas fa-users"></i>
            <p>Пользователей пока нет</p>
          </div>
          <div v-else class="users-list">
            <div v-for="user in usersList" :key="user.id" class="user-item">
              <div class="user-header">
                <h3>{{ user.name }}</h3>
              </div>
              
              <div class="user-info">
                <div class="info-row">
                  <span class="label">Email:</span>
                  <span class="value">{{ user.email }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Телефон:</span>
                  <span class="value">{{ user.phone || '—' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Баланс:</span>
                  <div class="balance-edit">
                    <span>{{ user.balance }} </span>
                    <span>USD</span>
                  </div>
                </div>
                <div class="user-actions">
                  <button @click="openTransactionModal(user, 'deposit')" class="btn-edit">
                    <i class="fas fa-plus"></i> Пополнить
                  </button>
                  <button @click="openTransactionModal(user, 'withdraw')" class="btn-delete">
                    <i class="fas fa-minus"></i> Вывести
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка Инвесторы в проектах -->
        <div v-else-if="activeTab === 'investors'" class="investors-tab">
          <div v-if="investorsList.length === 0" class="empty-state">
            <i class="fas fa-users-cog"></i>
            <p>Нет инвестиций пользователей в проекты</p>
          </div>
          <div v-else class="investors-list">
            <div v-for="inv in investorsList" :key="inv.id" class="investor-item">
              <div class="investor-header">
                <h3>{{ inv.username }}</h3>
                <button @click="deleteInvestor(inv.id)" class="btn-delete">
                  <i class="fas fa-trash"></i> Удалить
                </button>
              </div>

              <div class="investor-info">
                <div class="info-row">
                  <span class="label">ID инвестиции:</span>
                  <span class="value">{{ inv.id }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Проект:</span>
                  <span class="value">{{ inv.project_name }} (ID: {{ inv.project_id }})</span>
                </div>
                <div class="info-row">
                  <span class="label">Email:</span>
                  <span class="value">{{ inv.email }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Сумма инвестиции:</span>
                  <span class="value">${{ inv.investment.toLocaleString() }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Ежемесячный доход:</span>
                  <span class="value">${{ inv.monthlyReturn.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Платежей сделано:</span>
                  <span class="value">{{ inv.paymentsMade }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Дата начала:</span>
                  <span class="value">{{ formatDate(inv.created_at) }}</span>
                </div>
                <div v-if="inv.last_payment" class="info-row">
                  <span class="label">Последний платёж:</span>
                  <span class="value">{{ formatDate(inv.last_payment) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка История транзакций -->
        <div v-else-if="activeTab === 'transactions'" class="transactions-tab">
          <!-- Поле поиска по email -->
          <div class="search-filter">
            <div class="form-group">
              <label>Поиск по email</label>
              <input 
                v-model="transactionSearchEmail" 
                type="text" 
                class="form-input" 
                placeholder="Введите email пользователя"
              >
            </div>
          </div>

          <!-- Сообщение, если нет совпадений -->
          <div v-if="filteredTransactions.length === 0" class="empty-state">
            <i class="fas fa-exchange-alt"></i>
            <p>Нет транзакций по данному email</p>
          </div>

          <!-- Отображаем отфильтрованные транзакции -->
          <div v-else class="transactions-list">
            <div v-for="tx in filteredTransactions" :key="tx.id" class="transaction-item">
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
                
                <!-- Отображаем ID проекта, только если он есть и не равен -1 -->
                <div class="info-row" v-if="tx.project_id && tx.project_id !== -1">
                  <span class="label">ID проекта:</span>
                  <span class="value">{{ tx.project_id }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>  
    <!-- Модальные окна -->
    <!-- Модальное окно для добавления/редактирования новости -->
    <div v-if="showNewsModal" class="modal-overlay" @click="closeNewsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingNews ? 'Редактировать новость' : 'Добавить новость' }}</h2>
          <button @click="closeNewsModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Заголовок</label>
            <input v-model="newsForm.title" class="form-input" placeholder="Введите заголовок">
          </div>
          <div class="form-group">
            <label>Автор</label>
            <input v-model="newsForm.author" class="form-input" placeholder="Введите имя автора">
          </div>
          <div class="form-group">
            <label>Содержание</label>
            <textarea v-model="newsForm.content" class="form-textarea" placeholder="Введите содержание новости"></textarea>
          </div>
          <div class="form-group">
            <label>Изображение</label>
            <input v-model="newsForm.image_url" class="form-input" placeholder="Введите url картинки">
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeNewsModal" class="btn-secondary">Отмена</button>
          <button @click="saveNews" class="btn-primary">Сохранить</button>
        </div>
      </div>
    </div>

    <!-- Модальное окно для добавления/редактирования проекта -->
    <div v-if="showProjectModal" class="modal-overlay" @click="closeProjectModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ editingProject ? 'Редактировать проект' : 'Добавить проект' }}</h2>
          <button @click="closeProjectModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Название</label>
            <input v-model="projectForm.name" class="form-input" placeholder="Введите название проекта">
          </div>
          <div class="form-group">
            <label>Описание</label>
            <textarea v-model="projectForm.description" class="form-textarea" placeholder="Введите описание проекта"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Отрасль</label>
              <input v-model="projectForm.industry" class="form-input" placeholder="Введите отрасль">
            </div>
            <div class="form-group">
              <label>Доходность (%)</label>
              <input v-model="projectForm.returnRate" type="number" class="form-input" placeholder="15.5">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Срок (мес.)</label>
              <input v-model="projectForm.duration" type="number" class="form-input" placeholder="12">
            </div>
            <div class="form-group">
              <label>Мин. инвестиция ($)</label>
              <input v-model="projectForm.minInvestment" type="number" class="form-input" placeholder="1000">
            </div>
          </div>
          <div class="form-group">
            <label>Дата начала проекта (01-01-2025)</label>
            <input v-model="projectForm.created_at" type="text" class="form-input">
          </div>
          <div class="form-group">
            <label>Изображение</label>
            <input v-model="projectForm.image_url" class="form-input" placeholder="Введите url картинки">
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeProjectModal" class="btn-secondary">Отмена</button>
          <button @click="saveProject" class="btn-primary">Сохранить</button>
        </div>
      </div>
    </div>

    <!-- Модальное окно подтверждения -->
    <div v-if="showConfirmModal" class="modal-overlay" @click="closeConfirmModal">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <h2>Подтверждение действия</h2>
          <button @click="closeConfirmModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <p>Для подтверждения изменения требуется ввести код, отправленный на вашу почту.</p>
          <div class="form-group">
            <label>Код из письма</label>
            <input 
              v-model="confirmCode" 
              type="text" 
              class="form-input" 
              placeholder="Введите 6-значный код"
              @input="validateConfirmCode"
            >
            <div v-if="confirmCodeError" class="error-message">{{ confirmCodeError }}</div>
          </div>
          <div class="resend-container">
            <span v-if="!resendAvailable">Повторная отправка через {{ resendCountdown }} сек</span>
            <button v-else @click="resendConfirmCode" class="btn-link">Отправить код повторно</button>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeConfirmModal" class="btn-secondary">Отмена</button>
          <button @click="confirmAction" class="btn-primary" :disabled="!confirmCodeValid">Подтвердить</button>
        </div>
      </div>
    </div>

    <!-- Модалка для создания транзакции -->
    <div v-if="showTransactionModal" class="modal-overlay" @click="closeTransactionModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ transactionForm.type === 'deposit' ? 'Пополнение' : 'Вывод' }}</h2>
          <button @click="closeTransactionModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Пользователь</label>
            <input v-model="transactionForm.user_name" class="form-input" disabled>
          </div>
          <div class="form-group">
            <label>Сумма (USD)</label>
            <input v-model.number="transactionForm.amount" type="number" class="form-input" placeholder="Введите сумму">
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeTransactionModal" class="btn-secondary">Отмена</button>
          <button @click="saveTransaction" class="btn-primary">Создать</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import adminService from '../../services/adminService';

export default {
  data() {
    return {
      tabs: [
      { name: 'investors', title: 'Инвесторы в проектах', icon: 'fas fa-users-cog' }
      ],
      transactionSearchEmail: '',
      investorsList: [],
      id: '',
      typ: '',
      activeTab: 'news',
      tabs: [
        { name: 'news', title: 'Новости', icon: 'fas fa-newspaper' },
        { name: 'projects', title: 'Проекты', icon: 'fas fa-chart-line' },
        { name: 'users', title: 'Пользователи', icon: 'fas fa-users' },
        { name: 'transactions', title: 'История транзакций', icon: 'fas fa-exchange-alt' },
        { name: 'investors', title: 'Инвесторы в проектах', icon: 'fas fa-users-cog' }
      ],
      newsList: [],
      projectsList: [],
      usersList: [],
      transactionsList: [],
      showNewsModal: false,
      showProjectModal: false,
      showConfirmModal: false,
      editingNews: null,
      editingProject: null,
      newsForm: {
        title: '',
        author: '',
        content: '',
        image_url: '',
      },
      projectForm: {
        name: '',
        description: '',
        industry: '',
        return_rate: '',
        duration: '',
        min_investment: '',
        image_url: '',
        created_at: '',
      },
      confirmCode: '',
      confirmCodeError: '',
      resendAvailable: false,
      resendCountdown: 30,
      confirmActionData: null,
      loading: true,
      error: null,
      showTransactionModal: false,
      transactionForm: {
      user_id: '',
      user_name: '',
      type: 'deposit',
      amount: 0,
    },
    }
  },
  computed: {
    currentTab() {
      return this.tabs.find(tab => tab.name === this.activeTab);
    },
    confirmCodeValid() {
      const codeRegex = /^\d{6}$/;
      return codeRegex.test(this.confirmCode);
    },
    filteredTransactions() {
      if (!this.transactionSearchEmail.trim()) {
        return this.transactionsList;
      }
      const search = this.transactionSearchEmail.toLowerCase().trim();
      return this.transactionsList.filter(tx => 
        tx.email?.toLowerCase().includes(search)
      );
    }
  },
  async created() {
    await this.loadData();
  },
  methods: {
    async loadData() {
      this.loading = true;
      this.error = null;

      try {
        const token = localStorage.getItem('admin_token');
        if (!token) {
          this.$router.push('/admin/login');
          return;
        }

        const results = await Promise.allSettled([
          adminService.getNews(),
          adminService.getProjects(),
          adminService.getUsers(),
          adminService.getTransactions(),
          adminService.getProjectsUsers()
        ]);

        const [newsRes, projectsRes, usersRes, txRes] = results;

        console.log(projectsRes)

        this.newsList = this.handleResponse(newsRes);
        this.projectsList = this.handleResponse(projectsRes);
        this.usersList = this.handleResponse(usersRes);
        this.transactionsList = this.handleResponse(txRes);

        const investorsRes = results[4]; // 5-й результат
        this.investorsList = this.handleResponse(investorsRes);

        console.log(investorsRes)

      } catch (error) {
        console.error('Ошибка загрузки:', error);
        this.error = 'Не удалось загрузить данные.';
      } finally {
        this.loading = false;
      }
    },
    async deleteInvestor(investorId) {
      if (!confirm('Вы уверены, что хотите удалить эту инвестицию? Деньги будут возвращены пользователю.')) {
        return;
      }

      this.id = String(investorId);
      this.typ = 'deleteInvestor';
      await this.openConfirmModal();
    },
    openTransactionModal(user, type) {
      this.transactionForm = {
      user_id: user.id,
      user_name: user.name,
      type,
      amount: 0,
      }
      this.showTransactionModal = true
    },
    closeTransactionModal() {
      this.showTransactionModal = false
    },
    async saveTransaction() {
      if (this.transactionForm.amount <= 0) return
      this.id = String(this.transactionForm.user_id)
      this.typ = 'createTransaction'
      this.money = {
        type: String(this.transactionForm.type),
        amount: this.transactionForm.amount
      }
      this.showTransactionModal = false
      await this.openConfirmModal()
    },
    handleResponse(result) {
      if (result.status === 'fulfilled' && Array.isArray(result.value?.data)) {
        return result.value.data;
      } else {
        console.error(result.reason);
        return [];
      }
    },

    switchTab(tabName) {
      this.activeTab = tabName;
    },

    formatDate(dateString) {
      if (!dateString) return '—';
      const date = new Date(dateString);
      return isNaN(date) ? '—' : date.toLocaleDateString('ru-RU');
    },

    getStatusText(status) {
      const statusMap = {
        pending: 'В ожидании',
        approved: 'Одобрена',
        rejected: 'Отклонена',
        completed: 'Завершена'
      };
      return statusMap[status] || status;
    },

    // --- Методы для новостей ---
    openAddNews() {
      this.editingNews = null;
      this.newsForm = { title: '', author: '', content: '', image_url: '', is_published: true };
      this.showNewsModal = true;
    },
    editNews(news) {
      this.editingNews = news;
      this.newsForm = { ...news };
      this.showNewsModal = true;
    },
    async saveNews() {
      this.confirmActionData = {
        action: this.editingNews ? 'updateNews' : 'createNews',
        data: { ...this.newsForm }
      };
      if (this.editingNews){
        this.id = String(this.editingNews.id)
        this.typ = 'updateNews'
        await this.openConfirmModal();
      }
      else{
        const response = await adminService.createNews({...this.newsForm})
        let res;
        console.log('Полученные данные:', response.data.id);
        res = response.data.id;
        this.id = String(res)
        this.typ = 'saveNews'
        await this.openConfirmModal();
      }
    },
    async deleteNews(newsId) {
      this.id = String(newsId)
      this.typ = 'deleteNews'
      await this.openConfirmModal();
    },

    // --- Методы для проектов ---
    openAddProject() {
      this.editingProject = null;
      this.projectForm = {
        name: '', description: '', industry: '', return_rate: '', duration: '', min_investment: '', image_url: ''
      };
      this.showProjectModal = true;
    },
    editProject(project) {
      this.editingProject = project;
      this.projectForm = { ...project };
      this.id = String(project.id);
      this.typ = 'updateProject'
      this.showProjectModal = true;
    },
    async saveProject() {
      this.confirmActionData = {
        action: this.editingProject ? 'updateProject' : 'createProject',
        data: { ...this.projectForm }
      };
      if (this.typ != 'updateProject'){
        const response = await adminService.createProject({...this.projectForm})
        let res;
        console.log('Полученные данные:', response.data.id);
        res = response.data.id;
        this.id = String(res)
        this.typ = 'saveProject'
      }
      await this.openConfirmModal();
    },
    async deleteProject(projectId) {
      this.id = String(projectId)
      this.typ = 'deleteProject'
      await this.openConfirmModal();
    },
    async activeProject(projectId){
      this.id = String(projectId)
      this.typ = 'activeProject'
      await this.openConfirmModal();
    },
    
    // --- Методы для пользователей ---
    async updateUserBalance(user) {
      this.id = String(user.id)
      this.typ = 'updateUserBalance'
      this.money = user.balance
      await this.openConfirmModal();
    },
    
    // --- Модальные окна ---
    closeNewsModal() {
      this.showNewsModal = false;
      this.editingNews = null;
    },
    closeProjectModal() {
      this.showProjectModal = false;
      this.editingProject = null;
    },
    async openConfirmModal() {
      this.confirmCode = '';
      this.confirmCodeError = '';
      this.resendAvailable = false;
      this.resendCountdown = 30;
      this.showConfirmModal = true;

      try {
        console.log(this.id, this.typ);
        await adminService.sendConfirmCode(this.id, this.typ);
        const interval = setInterval(() => {
          this.resendCountdown--;
          if (this.resendCountdown <= 0) {
            clearInterval(interval);
            this.resendAvailable = true;
          }
        }, 1000);
      } catch (error) {
        console.error('Ошибка отправки кода:', error);
      }
    },
    closeConfirmModal() {
      this.showConfirmModal = false;
      this.confirmActionData = null;
    },
    validateConfirmCode() {
      const codeRegex = /^\d{6}$/;
      this.confirmCodeError = !this.confirmCode
        ? 'Код обязателен'
        : !codeRegex.test(this.confirmCode)
          ? 'Код должен содержать 6 цифр'
          : '';
    },
    async resendConfirmCode() {
      this.resendAvailable = false;
      this.resendCountdown = 30;
      try {
        await adminService.sendConfirmCode();
        const interval = setInterval(() => {
          this.resendCountdown--;
          if (this.resendCountdown <= 0) {
            clearInterval(interval);
            this.resendAvailable = true;
          }
        }, 1000);
      } catch (error) {
        this.resendAvailable = true;
      }
    },
    async confirmAction() {
      
      if (!this.confirmCodeValid) return;
      
      const res = await adminService.confirmAction(this.id, this.typ, this.confirmCode);
      console.log(res.status)
      if (res.status != '200'){
        this.confirmCodeError = 'Неверный код'
        return
      }
      if (this.typ === 'deleteInvestor') {
        await adminService.deleteProjectsUser(this.id);
      }

      console.log(this.typ)
      if (this.typ == 'createTransaction') {
        await adminService.createTransaction(this.id, this.money.type, this.money.amount)
      }

      if (this.typ == 'updateNews'){
        await adminService.updateNews(this.id, {...this.newsForm})
      }

      if (this.typ == 'updateUserBalance'){
        await adminService.updateUserBalance(this.id, this.money)
      }

      if (this.typ == 'deleteProject'){
        await adminService.deleteProject(this.id)
      }

      if (this.typ == 'updateProject'){
        await adminService.updateProject(this.id, {...this.projectForm})
      }

      if (this.typ == 'deleteNews'){
        await adminService.deleteNews(this.id)
      }

      // try {



      //   switch (this.confirmActionData.action) {
      //     case 'updateUserBalance':
      //       await adminService.updateUserBalance(this.confirmActionData.data.id, this.confirmActionData.data.balance);
      //       break;
      //     case 'createNews':
      //       await adminService.createNews(this.confirmActionData.data);
      //       break;
      //     case 'updateNews':
      //       await adminService.updateNews(this.confirmActionData.data.id, this.confirmActionData.data);
      //       break;
      //     case 'deleteNews':
      //       await adminService.deleteNews(this.confirmActionData.data.id);
      //       break;
      //     case 'createProject':
      //       await adminService.createProject(this.confirmActionData.data);
      //       break;
      //     case 'updateProject':
      //       await adminService.updateProject(this.confirmActionData.data.id, this.confirmActionData.data);
      //       break;
      //     case 'deleteProject':
      //       await adminService.deleteProject(this.confirmActionData.data.id);
      //       break;
      //   }

      await this.loadData();
      this.closeConfirmModal();
      this.closeNewsModal();
      this.closeProjectModal();

      this.$emit('notification', {
        type: 'success',
        message: 'Действие выполнено'
      });
    },

    // --- Обработчики файлов ---
    handleImageUpload(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => (this.newsForm.image_url = e.target.result);
        reader.readAsDataURL(file);
      }
    },
    handleProjectImageUpload(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => (this.projectForm.image_url = e.target.result);
        reader.readAsDataURL(file);
      }
    },

    // --- Выход ---
    logout() {
      localStorage.removeItem('admin_token');
      this.$router.push('/admin/login');
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
  display: flex;
  min-height: 100vh;
  background: #1a202c;
}

/* Сайдбар */
.admin-sidebar {
  width: 280px;
  background: #1a202c;
  border-right: 1px solid rgba(72, 187, 120, 0.2);
  display: flex;
  flex-direction: column;
}

.admin-header {
  padding: 20px;
  border-bottom: 1px solid rgba(72, 187, 120, 0.2);
}

.admin-header h2 {
  color: white;
  margin: 0;
  font-size: 1.5rem;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Состояния загрузки и ошибок */
.loading-state, .error-state, .empty-state {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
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

.logout-btn {
  width: 100%;
  padding: 10px;
  background: rgba(229, 62, 62, 0.2);
  border: 1px solid rgba(229, 62, 62, 0.3);
  border-radius: 8px;
  color: #e53e3e;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.logout-btn:hover {
  background: rgba(229, 62, 62, 0.3);
  color: #f56565;
}

.admin-nav {
  flex: 1;
  padding: 20px;
}

.nav-item {
  width: 100%;
  padding: 15px 20px;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.nav-item.active {
  background: rgba(72, 187, 120, 0.2);
  color: #48bb78;
  border: 1px solid rgba(72, 187, 120, 0.3);
}

.nav-item:hover:not(.active) {
  background: rgba(30, 41, 59, 0.5);
  color: white;
}

/* Основное содержимое */
.admin-content {
  flex: 1;
  padding: 40px;
  overflow-y: auto;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.content-header h1 {
  color: white;
  font-size: 2rem;
  margin: 0;
}

.header-actions .btn-primary {
  margin-left: 10px;
}

/* Общие стили для вкладок */
.tab-content {
  background: rgba(26, 32, 44, 0.6);
  border-radius: 16px;
  padding: 30px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(72, 187, 120, 0.2);
}

/* Вкладка Новости */
.news-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.news-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.news-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.news-header h3 {
  color: white;
  margin: 0;
  font-size: 1.4rem;
}

.news-actions {
  display: flex;
  gap: 10px;
}

/* Вкладка Проекты */
.projects-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.project-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.project-header h3 {
  color: white;
  margin: 0;
  font-size: 1.4rem;
}

.project-info {
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  margin-bottom: 10px;
}

.label {
  width: 180px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

.value {
  color: white;
  flex: 1;
}

/* Прогресс-бар для проектов */
.progress-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #48bb78, #38a169);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-info {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-top: 5px;
  text-align: right;
}

/* Вкладки заявок */
.requests-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.request-item {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(72, 187, 120, 0.2);
}


.request-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.request-header h3 {
  color: white;
  margin: 0;
  font-size: 1.4rem;
}

.status {
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status.pending {
  background: rgba(236, 201, 75, 0.2);
  color: #ecc94b;
}

.status.approved {
  background: rgba(72, 187, 120, 0.2);
  color: #48bb78;
}

.status.rejected {
  background: rgba(229, 62, 62, 0.2);
  color: #e53e3e;
}

.status.completed {
  background: rgba(48, 181, 104, 0.2);
  color: #30b568;
}

.request-info {
  margin-bottom: 20px;
}

.request-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.status-select {
  padding: 10px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 14px;
}

/* Кнопки */
.btn-primary {
  padding: 12px 24px;
  background: linear-gradient(90deg, #48bb78, #38a169);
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

.btn-edit {
  padding: 8px 16px;
  background: rgba(72, 187, 120, 0.2);
  border: 1px solid rgba(72, 187, 120, 0.3);
  border-radius: 8px;
  color: #48bb78;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-edit:hover {
  background: rgba(72, 187, 120, 0.3);
}

.btn-delete {
  padding: 8px 16px;
  background: rgba(229, 62, 62, 0.2);
  border: 1px solid rgba(229, 62, 62, 0.3);
  border-radius: 8px;
  color: #e53e3e;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-delete:hover {
  background: rgba(229, 62, 62, 0.3);
}

/* Модальные окна */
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
  z-index: 1000;
}

.modal-content {
  background: #1a202c;
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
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

.modal-body {
  padding: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
  font-weight: 500;
}

.form-input, .form-textarea, .form-select {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid rgba(72, 187, 120, 0.2);
  border-radius: 8px;
  color: white;
  font-size: 16px;
}

.form-textarea {
  min-height: 120px;
  resize: vertical;
}

.form-select {
  cursor: pointer;
}

.form-input:focus, .form-textarea:focus, .form-select:focus {
  outline: none;
  border-color: #48bb78;
  box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.2);
}

.image-preview {
  margin-top: 10px;
}

.image-preview img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  object-fit: cover;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row .form-group {
  flex: 1;
}


.modal-footer {
  padding: 20px 30px;
  border-top: 1px solid rgba(72, 187, 120, 0.2);
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* Специальные модальные окна */
.confirm-modal {
  max-width: 500px;
}

.resend-container {
  margin: 20px 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

/* Адаптивность */
@media (max-width: 992px) {
  .admin-dashboard {
    flex-direction: column;
  }
  
  .admin-sidebar {
    width: 100%;
    height: auto;
  }
  
  .admin-content {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .admin-header, .content-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .header-actions {
    margin-top: 20px;
  }
  
  .header-actions .btn-primary {
    width: 100%;
    margin-left: 0;
  }
  
  .form-row {
    flex-direction: column;
  }
  
  .modal-body {
    padding: 20px;
  }
  
  .modal-footer {
    padding: 20px;
  }
}
</style>
