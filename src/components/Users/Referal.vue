<template>
  <div class="referal-page">
    <div class="container">
      <h2>Реферальная система</h2>
      <p class="description">
        Зарабатывайте <strong>5%</strong> от выручки с вклада каждого приглашённого вами пользователя.
      </p>

      <div v-if="isLoggedIn" class="referal-content">
        <div class="invite-section">
          <h3>Ваш код приглашения</h3>
          <div class="link-container">
            <input type="text" :value="referralLink" readonly class="referral-input" />
            <button @click="copyLink" class="copy-btn">Копировать</button>
        </div>
        </div>

        <div class="referrals-section">
          <h3>Ваши рефералы</h3>
          <div v-if="referrals.length > 0" class="referrals-list">
            <div v-for="referral in referrals" :key="referral.id" class="referral-item">
              <span class="referral-name">{{ referral.name || referral.email }}</span>
              <span class="earned">Заработано: {{ referral.earned_money }} $</span>
            </div>
          </div>
          <p v-else class="no-referrals">У вас пока нет приглашённых пользователей.</p>
        </div>
      </div>

      <div v-else class="not-logged-in">
        <p>Чтобы использовать реферальную систему, <router-link to="/login">войдите</router-link> в аккаунт.</p>
      </div>
    </div>
  </div>
</template>

<script>
import user from '../../services/user';

export default {
  name: 'Referal',
  data() {
    return {
      isLoggedIn: false,
      referralLink: '',
      referrals: []
    }
  },
  async mounted() {
    this.checkAuth();
    if (this.isLoggedIn) {
      await this.loadReferralLink();
      await this.loadData();
    }
  },
  methods: {
    checkAuth() {
      this.isLoggedIn = !!localStorage.getItem('user');
    },
    
    async loadReferralLink() {
      try {
        const servUserStr = localStorage.getItem("user");
        if (servUserStr) {
          const servUser = JSON.parse(servUserStr);
          // Используем ref_code вместо referralCode
          this.referralLink = servUser.referralCode;
        }
      } catch (error) {
        console.error('Ошибка при загрузке реферальной ссылки:', error);
      }
    },
    
    async loadData(){
      try {
        const servUserStr = localStorage.getItem("user");
        if (!servUserStr) return;
        
        const servUser = JSON.parse(servUserStr);
        const userId = servUser.id;
        
        // Проверяем, существует ли метод getReferrals в сервисе user
        if (typeof user.getRefferals !== 'function') {
          console.error('Метод getReferrals не найден в сервисе user');
          return;
        }
        
        const response = await user.getRefferals(userId);
        
        // Очищаем массив перед добавлением новых данных
        this.referrals = [];
        
        // Проверяем структуру ответа
        if (response && response.data) {
          // Если данные приходят в виде массива
          if (Array.isArray(response.data)) {
            this.referrals = response.data.map(referral => ({
              name: referral.name || '',
              earned_money: referral.earned_money || 0
            }));
          } else {
            // Если данные приходят в другом формате
            Object.values(response.data).forEach(referral => {
              this.referrals.push({
                name: referral.name || '',
                earned_money: referral.earned_money || 0
              });
            });
          }
        }
      } catch (error) {
        console.error('Ошибка при загрузке рефералов:', error);
        // Можно показать пользователю сообщение об ошибке
        this.errorMessage = 'Не удалось загрузить список рефералов';
      }
    },
    
    copyLink() {
      if (!this.referralLink) {
        alert('Сначала войдите в аккаунт');
        return;
      }
      
      navigator.clipboard.writeText(this.referralLink)
        .then(() => {
          alert('Ссылка скопирована!');
        })
        .catch(err => {
          console.error('Не удалось скопировать ссылку: ', err);
          alert('Не удалось скопировать ссылку');
        });
    },
    
    shareLink() {
      if (!this.referralLink) {
        alert('Сначала войдите в аккаунт');
        return;
      }
      
      if (navigator.share) {
        navigator.share({
          title: 'Присоединяйся к AIWA Capital!',
          text: 'Используй мою ссылку для регистрации:',
          url: this.referralLink
        }).catch(console.error);
      } else {
        this.copyLink();
      }
    }
  },
  
  // Добавляем наблюдатель на изменение авторизации
  watch: {
    isLoggedIn: {
      handler(newVal) {
        if (newVal) {
          this.loadReferralLink();
          this.loadData();
        }
      },
      immediate: true
    }
  }
}
</script>

<style scoped>
.referal-page {
  padding-top: 90px;
  background: #1a202c;
  min-height: 100vh;
  color: white; /* ✅ Сделали текст белым */
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

h2 {
  font-size: 2rem;
  margin-bottom: 20px;
  color: white; /* ✅ Белый заголовок */
  text-align: center;
}

.description {
  font-size: 1.2rem;
  text-align: center;
  margin-bottom: 40px;
  color: rgba(255, 255, 255, 0.8); /* ✅ Белый с прозрачностью */
}

.invite-section, .referrals-section {
  background: rgba(30, 36, 48, 0.7);
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
  border: 1px solid rgba(72, 187, 120, 0.2);
}

h3 {
  margin-top: 0;
  color: #48bb78; /* ✅ Зелёный заголовок секции */
}

.link-container {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.referral-input {
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  background: rgba(40, 44, 52, 0.8);
  color: white; /* ✅ Белый текст в инпуте */
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.copy-btn, .share-btn {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  background: #48bb78;
  color: white;
  cursor: pointer;
  transition: background 0.3s;
}

.copy-btn:hover, .share-btn:hover {
  background: #38a169;
}

.referrals-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.referral-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: rgba(40, 44, 52, 0.6);
  border-radius: 8px;
  border: 1px solid rgba(72, 187, 120, 0.1);
}

.referral-name {
  font-weight: 500;
  color: white; /* ✅ Белый текст имени */
}

.earned {
  color: #48bb78; /* ✅ Зелёный цвет для заработка */
}

.no-referrals {
  text-align: center;
  color: rgba(255, 255, 255, 0.6); /* ✅ Белый с прозрачностью */
  font-style: italic;
}

.not-logged-in {
  text-align: center;
  font-size: 1.2rem;
  color: white; /* ✅ Белый текст */
}

.not-logged-in a {
  color: #48bb78;
  text-decoration: none;
}

.not-logged-in a:hover {
  text-decoration: underline;
}
</style>