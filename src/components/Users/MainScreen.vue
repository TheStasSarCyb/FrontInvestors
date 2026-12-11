<template>
  <div class="main-screen">
    <navbar />
    <div class="terms-window">
      <h2>Пользовательское соглашение</h2>
      <!-- <div class='cofirm-text'> -->

1. Общие положения

1.1. Настоящее Пользовательское соглашение (далее — «Соглашение») регулирует порядок участия пользователей (далее — «Инвестор») в инвестиционном фонде aiwa-capital (далее — «Фонд»).
1.2. При регистрации/внесении средств Инвестор подтверждает согласие с условиями Соглашения.
1.3. Фонд действует в рамках законодательства и принципов халяльных инвестиций, исключая риба (процент), азартные сделки и запрещённые виды деятельности.

2. Условия инвестирования

2.1. Минимальная сумма вклада: 10000руб.
2.2. Доходность фонда прогнозируется на уровне 5–7% в месяц, но не является гарантированной величиной.
2.3. Выплаты дохода осуществляются ежемесячно на реквизиты, указанные Инвестором.
2.4. Инвестор может вывести вклад полностью или частично в порядке, установленном Фондом: за 15 рабочих дней до даты вывода.

3. Права и обязанности сторон

Фонд обязуется:
 • использовать средства Инвестора исключительно в рамках заявленных направлений (торговля, микрофинансирование, долевое участие и пр.);
 • предоставлять Инвестору отчётность о результатах деятельности фонда;
 • соблюдать конфиденциальность персональных данных Инвестора.

Инвестор обязуется:
 • предоставлять достоверные данные при регистрации и переводе средств;
 • не использовать услуги Фонда для отмывания денежных средств или иных противоправных действий;
 • уважать внутренние правила Фонда.

4. Ответственность

4.1. Фонд не является банком или кредитной организацией.
4.2. Инвестор осознаёт возможные финансовые риски и принимает их на себя.
4.3. Фонд не несёт ответственности за убытки, вызванные обстоятельствами непреодолимой силы (форс-мажор).

5. Конфиденциальность

5.1. Персональные данные Инвесторов обрабатываются в соответствии с законодательством и не передаются третьим лицам без согласия, за исключением случаев, предусмотренных законом.

6. Заключительные положения

6.1. Фонд имеет право вносить изменения в Соглашение, уведомив Инвесторов за 7 дней до вступления изменений в силу.
6.2. Все споры решаются путём переговоров. При недостижении соглашения — в судебном порядке по месту регистрации Фонда
<!-- </div> -->
</div>
<button @click="acceptTerms" class="but">Принять</button>
  </div>
</template>

<script>
import Navbar from './Navbar.vue'

export default {
  methods: {
     acceptTerms() {
      // Сохраняем в localStorage, что пользователь принял соглашение
      localStorage.setItem('termsAccepted', 'true');
      // Перенаправляем на главную или другую страницу
      this.$router.push('/news'); // или '/dashboard', '/home' — куда нужно
    }
  }
}
</script>

<style scoped>
.cofirm-text{
  max-height: calc(100vh - 70px);
  overflow-y: scroll;
}

.main-screen {
  position: relative;
  min-height: 100vh;
  background-color: #1a202c;
  padding: 20px; /* ✅ Добавили отступы по краям экрана */
  box-sizing: border-box;
}

.terms-window {
  max-height: calc(80vh - 70px);
  overflow-y: scroll;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #2d3748;
  padding: 30px 25px; /* ✅ Больше вертикального отступа */
  border-radius: 12px;
  text-align: left; /* ✅ Выравнивание текста по левому краю для удобства чтения */
  max-width: 90%; /* ✅ Ограничение ширины на маленьких экранах */
  width: 600px; /* ✅ Максимальная ширина на десктопе */
  box-sizing: border-box;
  overflow-wrap: break-word; /* ✅ Перенос длинных слов */
  word-wrap: break-word;
}

.terms-window h2 {
  text-align: center;
  margin-bottom: 20px;
  color: white;
}

.terms-window p {
  color: #e2e8f0;
  line-height: 1.6;
  font-size: 16px;
  margin: 0 0 20px 0;
  text-align: justify; /* ✅ Выравнивание по ширине */
}

.but {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: block;
  width: 100%;
  max-width: 300px;
  padding: 14px 20px;
  background-color: #48bb78;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: white;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  transition: background-color 0.3s;
}

.but:hover {
  background-color: #38a169;
}

/* 📱 Адаптация под мобильные устройства */
@media (max-width: 768px) {
  .terms-window {
    max-height: calc(80vh - 70px);
    width: 95%; /* ✅ Почти на всю ширину экрана */
    padding: 25px 20px;
    /* top: 55%; ✅ Чуть ниже центра — чтобы не упиралось в статус-бар */
  }

  .terms-window h2 {
    font-size: 1.5rem;
    margin-bottom: 18px;
  }

  .terms-window p {
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 18px;
  }

  .but {
    font-size: 16px;
    padding: 14px;
  }
}

@media (max-width: 480px) {
  .terms-window {
    /* top: 58%; ✅ Еще ниже на очень маленьких экранах */
    padding: 20px 16px;
  }

  .terms-window h2 {
    font-size: 1.3rem;
  }

  .terms-window p {
    font-size: 13px;
    line-height: 1.5;
  }

  .but {
    font-size: 15px;
    padding: 12px;
  }
}

/* 🖥️ Дополнительно: ограничение высоты и скролл внутри окна на маленьких экранах */
@media (max-height: 700px) {
  .terms-window {
    max-height: 85vh;
    overflow-y: auto;
    padding-right: 10px; /* ✅ Для скроллбара */
  }
}
</style>