<template>
  <div class="news-container">
    <div class="news-header">
      <h1><i class="fas fa-newspaper"></i> Последние новости</h1>
      <p class="news-subtitle">Актуальные обновления и важные события из мира инвестиций</p>
    </div>
    
    <div class="news-grid">
      <div 
        v-for="news in newsList" 
        :key="news.id" 
        class="news-card"
        @click="openNewsDetails(news)"
      >
        <div class="news-image" :style="{ backgroundImage: 'url(' + news.image_url + ')' }">
          <div class="news-date">
            <div class="day">{{ news.created_at.slice(0, 10) }}</div>
            <!-- <div class="month">{{ news.month }}</div> -->
          </div>
        </div>
        <div class="news-content">
          <h3>{{ news.title }}</h3>
          <p class="news-excerpt">{{ news.excerpt }}</p>
          <div class="news-meta">
            <div class="author">
              <i class="fas fa-user"></i>
              <span>{{ news.author }}</span>
            </div>
            <!-- <div class="reading-time">
              <i class="fas fa-clock"></i>
              <span>{{ news.readingTime }} мин</span>
            </div> -->
          </div>
          <!-- <div class="popularity-bar">
            <div class="popularity-label">Популярность: {{ news.popularity }}%</div>
            <div class="bar-container">
              <div class="bar-fill" :style="{ width: news.popularity + '%', background: getPopularityColor(news.popularity) }"></div>
            </div>
          </div> -->
        </div>
      </div>
    </div>
    
    <!-- Модальное окно для деталей новости -->
    <div class="news-modal-overlay" v-if="showNewsDetails" @click.self="closeNewsDetails">
      <div class="news-modal">
        <span class="close-btn" @click="closeNewsDetails">&times;</span>
        <div class="modal-header" :style="{ backgroundImage: 'url(' + selectedNews.image_url + ')' }">
          <div class="header-overlay"></div>
        </div>
        <div class="modal-content">
          <h2>{{ selectedNews.title }}</h2>
          <div class="news-meta">
            <div class="author">
              <i class="fas fa-user"></i>
              <span>{{ selectedNews.author }}</span>
            </div>
            <!-- <div class="reading-time">
              <i class="fas fa-clock"></i>
              <span>{{ selectedNews.readingTime }} мин чтения</span>
            </div> -->
            <div class="date">
              <i class="fas fa-calendar"></i>
              <span>{{ selectedNews.date }}</span>
            </div>
          </div>
          <div class="news-full-content" v-html="selectedNews.content"></div>
          <!-- <div class="popularity-bar">
            <div class="popularity-label">Популярность: {{ selectedNews.popularity }}%</div>
            <div class="bar-container">
              <div class="bar-fill" :style="{ width: selectedNews.popularity + '%', background: getPopularityColor(selectedNews.popularity) }"></div>
            </div>
          </div> -->
        </div>
        <!-- <div class="modal-footer">
          <button class="share-btn">
            <i class="fas fa-share-alt"></i> Поделиться
          </button>
          <button class="read-more-btn" @click="goToProject(selectedNews.projectId)">
            <i class="fas fa-external-link-alt"></i> Перейти к проекту
          </button>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script>
import adminService from '../../services/adminService';

export default {
  data() {
    return {
      showNewsDetails: false,
      selectedNews: null,
      newsList: [
        // {
        //   id: 1,
        //   title: 'Новый рекорд в солнечной энергетике',
        //   excerpt: 'Компания SolarTech достигла невероятных показателей эффективности солнечных панелей, установив новый мировой рекорд.',
        //   category: 'Проекты',
        //   day: '15',
        //   month: 'Июл',
        //   author: 'Анна Петрова',
        //   readingTime: '5',
        //   popularity: 85,
        //   image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //   date: '15 июля 2023',
        //   content: `<p>Компания SolarTech достигла невероятных показателей эффективности солнечных панелей, установив новый мировой рекорд. Инновационные технологии, разработанные инженерами компании, позволили увеличить КПД солнечных батарей до 28,5%, что на 3,2% превышает предыдущий рекорд.</p>
          
        //   <p>Это прорывное достижение стало возможным благодаря использованию новых материалов и уникальной конструкции панелей, которые теперь способны эффективно улавливать солнечный свет даже в пасмурную погоду и при низком угле падения солнечных лучей.</p>
          
        //   <h3>Технические особенности</h3>
        //   <p>Новые солнечные панели SolarTech оснащены:</p>
        //   <ul>
        //     <li>Многослойной структурой с гетеропереходами</li>
        //     <li>Системой автоматической ориентации на солнце</li>
        //     <li>Встроенной системой охлаждения</li>
        //     <li>Технологией самоочистки поверхности</li>
        //   </ul>
          
        //   <p>Кроме того, компания разработала уникальный алгоритм управления солнечными фермами, который позволяет оптимально распределять выработанную энергию и минимизировать потери.</p>
          
        //   <h3>Экономический эффект</h3>
        //   <p>По оценкам аналитиков, внедрение новых технологий позволит снизить стоимость солнечной энергии на 22% по сравнению с текущими показателями. Это сделает солнечную энергетику еще более конкурентоспособной по сравнению с традиционными источниками энергии.</p>
          
        //   <p>Эксперты отмечают, что данный прорыв может ускорить переход многих стран на возобновляемые источники энергии и помочь достичь целей Парижского соглашения по климату намного раньше запланированного срока.</p>
          
        //   <h3>Перспективы развития</h3>
        //   <p>В ближайшие 3 года компания планирует запустить серийное производство новых солнечных панелей и реализовать несколько крупных проектов в Европе и Азии. Общий объем инвестиций в новые проекты составляет более $500 миллионов.</p>
          
        //   <p>Ожидается, что к 2026 году установленная мощность солнечных электростанций на основе новой технологии достигнет 5 ГВт, что эквивалентно потреблению энергии 1,5 миллиона домохозяйств.</p>
          
        //   <p>Инвесторы отмечают высокую привлекательность проектов SolarTech и прогнозируют доходность инвестиций в данные проекты на уровне 18-22% годовых в течение 10-летнего периода реализации.</p>
          
        //   <p>Компания продолжает исследования в области солнечной энергетики и уже работает над следующим поколением солнечных панелей с ожидаемым КПД более 32%. Эти разработки находятся на стадии лабораторных испытаний и могут быть представлены к концу 2024 года.</p>
          
        //   <p>Новые технологии SolarTech уже привлекли внимание крупных международных инвесторов, и в настоящее время ведутся переговоры о стратегическом партнерстве с ведущими энергетическими компаниями Европы и Азии.</p>
          
        //   <p>По мнению экспертов, этот прорыв может стать переломным моментом в развитии солнечной энергетики и значительно ускорить переход мира на возобновляемые источники энергии.</p>
          
        //   <p>Дополнительные исследования показывают, что новые солнечные панели сохраняют высокую эффективность даже в условиях экстремальных температур и высокой влажности, что расширяет географию их применения.</p>
          
        //   <p>Компания также разработала систему утилизации старых солнечных панелей, что делает весь жизненный цикл продукции экологически безопасным и соответствующим самым строгим стандартам устойчивого развития.</p>
          
        //   <p>В ближайшее время SolarTech планирует запустить образовательную программу для инженеров и технического персонала, что позволит ускорить внедрение новых технологий на рынках разных стран.</p>
          
        //   <p>Инвесторы, участвующие в текущих проектах, уже отмечают положительную динамику и ожидают первых дивидендов уже в конце текущего года.</p>
          
        //   <p>Специалисты рекомендуют обратить внимание на данный сегмент рынка как на один из наиболее перспективных в сфере возобновляемой энергетики.</p>`,
        //   projectId: 1
        // },
        // {
        //   id: 2,
        //   title: 'Технологический стартап привлек рекордные инвестиции',
        //   excerpt: 'Инновационная платформа для удаленной работы с использованием технологий AI привлекла $25 млн инвестиций на ранней стадии.',
        //   category: 'Технологии',
        //   day: '20',
        //   month: 'Июл',
        //   author: 'Иван Сидоров',
        //   readingTime: '4',
        //   popularity: 72,
        //   image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //   date: '20 июля 2023',
        //   content: `<p>Инновационная платформа для удаленной работы с использованием технологий AI привлекла $25 млн инвестиций на ранней стадии. Этот результат стал рекордным для технологического сектора в текущем году и свидетельствует о высокой оценке потенциала проекта со стороны инвесторов.</p>
          
        //   <p>Новая платформа, получившая название "WorkSmart AI", использует передовые алгоритмы искусственного интеллекта для оптимизации процессов удаленной работы. Система автоматически анализирует рабочие процессы, выявляет узкие места и предлагает решения для повышения производительности сотрудников.</p>
          
        //   <h3>Ключевые особенности платформы</h3>
        //   <p>WorkSmart AI включает в себя несколько инновационных компонентов:</p>
        //   <ul>
        //     <li>Систему анализа производительности в реальном времени</li>
        //     <li>AI-ассистента для автоматизации рутинных задач</li>
        //     <li>Интеллектуальный планировщик рабочего времени</li>
        //     <li>Систему предиктивного анализа для предотвращения выгорания сотрудников</li>
        //     <li>Интеграцию с основными бизнес-приложениями</li>
        //   </ul>
          
        //   <p>Особое внимание разработчики уделили вопросам конфиденциальности данных. Все обработанные данные шифруются и хранятся в защищенных облачных хранилищах с многоуровневой аутентификацией.</p>
          
        //   <h3>Результаты тестирования</h3>
        //   <p>Платформа прошла успешное тестирование в 15 компаниях разного профиля. В среднем, компании, внедрившие WorkSmart AI, зафиксировали рост производительности на 38% и сокращение времени на выполнение рутинных задач на 52%.</p>
          
        //   <p>Одним из ключевых преимуществ системы стала способность адаптироваться к специфике разных отраслей. В ходе тестирования были разработаны отраслевые модули для IT, финансов, медицины и образования.</p>
          
        //   <h3>Планы развития</h3>
        //   <p>Привлеченные инвестиции будут направлены на:</p>
        //   <ul>
        //     <li>Расширение команды разработчиков</li>
        //     <li>Развитие международного присутствия</li>
        //     <li>Создание новых отраслевых модулей</li>
        //     <li>Улучшение AI-алгоритмов</li>
        //     <li>Интеграцию с популярными корпоративными системами</li>
        //   </ul>
          
        //   <p>Компания планирует выйти на международный рынок в течение ближайших 6 месяцев, начав с рынков США и Европы. К концу года ожидается запуск мобильных приложений для iOS и Android.</p>
          
        //   <p>Эксперты оценивают потенциальную рыночную долю WorkSmart AI к 2025 году в 15-20% сегмента решений для удаленной работы, что соответствует рыночной капитализации около $2 миллиардов.</p>
          
        //   <p>Инвесторы отмечают, что текущая оценка проекта составляет $120 млн, что делает его привлекательным для дальнейших инвестиций с хорошим потенциалом роста.</p>
          
        //   <p>Ожидается, что к концу года платформа будет интегрирована более чем с 50 популярными бизнес-приложениями, что значительно расширит ее функциональные возможности и привлечет новых пользователей.</p>
          
        //   <p>Команда разработчиков также работает над созданием системы машинного обучения, которая будет самостоятельно адаптироваться к рабочим привычкам сотрудников, делая платформу еще более персонализированной и эффективной.</p>
          
        //   <p>В ближайшие месяцы планируется запуск партнерской программы, которая позволит интеграторам и консультантам предлагать решения на базе WorkSmart AI своим клиентам.</p>
          
        //   <p>Эксперты отмечают высокую перспективность проекта и рекомендуют рассмотреть его в качестве потенциальной инвестиции с ожидаемой доходностью 25-30% годовых в течение 5-летнего периода.</p>
          
        //   <p>Компания уже подписала соглашения о сотрудничестве с тремя крупными консалтинговыми фирмами, что ускорит процесс внедрения платформы в корпоративную среду.</p>
          
        //   <p>Ожидается, что к концу года количество активных пользователей превысит 100 000, а к концу следующего года - 500 000 пользователей.</p>
          
        //   <p>Инвесторы, участвующие в текущем раунде, получат долю в размере 20,8% компании, что при текущей оценке соответствует привлеченной сумме в $25 млн.</p>`,
        //   projectId: 2
        // },
        // {
        //   id: 3,
        //   title: 'Строительство нового жилого комплекса завершено на 90%',
        //   excerpt: 'Проект строительства бизнес-класса в центре города достиг значительных результатов, завершив основные строительные работы.',
        //   category: 'Недвижимость',
        //   day: '01',
        //   month: 'Июн',
        //   author: 'Елена Кузнецова',
        //   readingTime: '6',
        //   popularity: 65,
        //   image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //   date: '01 июня 2023',
        //   content: `<p>Проект строительства жилого комплекса бизнес-класса в центре города достиг значительных результатов, завершив основные строительные работы на 90%. Это важный этап в реализации масштабного инвестиционного проекта, который включает 150 квартир, коммерческие помещения и парковку на 200 машин.</p>
          
        //   <p>Согласно графику работ, все строительно-монтажные работы будут завершены к концу текущего квартала, после чего начнется этап внутренней отделки и благоустройства прилегающей территории.</p>
          
        //   <h3>Технические характеристики проекта</h3>
        //   <p>Жилой комплекс представляет собой 12-этажное здание с подземной парковкой и коммерческими помещениями на первом этаже. Основные технические характеристики:</p>
        //   <ul>
        //     <li>Общая площадь: 25 000 кв.м</li>
        //     <li>Жилая площадь: 18 500 кв.м</li>
        //     <li>Количество квартир: 150 (от 1 до 4 комнат)</li>
        //     <li>Парковочных мест: 200 (120 подземных)</li>
        //     <li>Коммерческие помещения: 2 500 кв.м</li>
        //     <li>Зеленая зона: 3 000 кв.м</li>
        //   </ul>
          
        //   <p>Особое внимание при проектировании было уделено энергоэффективности здания. Комплекс оснащен системой рекуперации тепла, солнечными панелями для обеспечения общедомовых нужд и современной системой умного дома.</p>
          
        //   <h3>Продажи и инвестиции</h3>
        //   <p>На текущий момент продано 85% квартир, что превышает первоначальные прогнозы. Средняя стоимость квадратного метра составляет $4 200, что на 15% ниже среднерыночных показателей для аналогичных объектов в этом районе.</p>
          
        //   <p>Инвестиционный портфель проекта формируется из нескольких источников:</p>
        //   <ul>
        //     <li>Частные инвестиции: 40%</li>
        //     <li>Банковское финансирование: 35%</li>
        //     <li>Продажа квартир: 25%</li>
        //   </ul>
          
        //   <p>Ожидаемая доходность проекта для инвесторов составляет 12-14% годовых, что является привлекательным показателем для сегмента недвижимости премиум-класса.</p>
          
        //   <h3>Благоустройство территории</h3>
        //   <p>Прилегающая территория будет преобразована в современную зону отдыха с:</p>
        //   <ul>
        //     <li>Детской игровой площадкой с безопасным покрытием</li>
        //     <li>Зоной отдыха для взрослых с лавочками и зелеными насаждениями</li>
        //     <li>Спортивной площадкой с тренажерами</li>
        //     <li>Велосипедными стоянками и дорожками</li>
        //     <li>Системой умного освещения и видеонаблюдения</li>
        //   </ul>
          
        //   <p>Особенностью проекта стало создание "зеленой крыши" на коммерческих помещениях, которая не только улучшит микроклимат в районе, но и станет дополнительной зоной отдыха для жильцов.</p>
          
        //   <h3>Гарантии и безопасность</h3>
        //   <p>Все квартиры будут сдаваться с чистовой отделкой от застройщика. Для обеспечения безопасности жильцов установлены современные системы контроля доступа, видеонаблюдения и пожарной безопасности.</p>
          
        //   <p>Юридическая чистота проекта подтверждена независимыми экспертами, а все объекты застрахованы на весь период строительства и в течение 5 лет после ввода в эксплуатацию.</p>
          
        //   <p>Инвесторы отмечают высокую степень прозрачности проекта и регулярное предоставление отчетности, что снижает риски и повышает доверие к проекту.</p>
          
        //   <p>По завершении строительства комплекс будет передан в управление профессиональной управляющей компании с международным опытом, что гарантирует высокое качество обслуживания и сохранность инвестиций.</p>
          
        //   <p>Эксперты прогнозируют рост стоимости недвижимости в этом районе на 20-25% в течение ближайших 3 лет благодаря завершению инфраструктурных проектов и росту спроса на жилье бизнес-класса.</p>
          
        //   <p>Для инвесторов, вложивших средства на ранней стадии, ожидаемая доходность может достигать 35-40% от первоначальных вложений к моменту завершения проекта.</p>
          
        //   <p>Компания-застройщик имеет 12-летний опыт реализации подобных проектов и безупречную репутацию на рынке, что дополнительно снижает риски для инвесторов.</p>
          
        //   <p>В настоящее время доступны последние инвестиционные предложения с возможностью получения квартиры в собственность или сдачи в аренду с гарантированной доходностью 8% годовых на 5 лет.</p>
          
        //   <p>Специалисты рекомендуют рассмотреть данный проект как надежный вариант долгосрочных инвестиций в недвижимость с умеренными рисками и стабильной доходностью.</p>
          
        //   <p>Компания планирует запустить программу лояльности для инвесторов, включающую скидки на последующие проекты и приоритетное право выбора объектов недвижимости.</p>
          
        //   <p>По завершении текущего проекта застройщик приступит к реализации нового жилого комплекса в другом районе города, что создаст дополнительные возможности для инвестирования.</p>`,
        //   projectId: 3
        // }
      ]
    }
  },
  async created() {
    await this.loadData();
  },
  methods: {
    async loadData(){
      const response = await adminService.getNews();
      for (let proj in response.data){
        console.log(response.data[proj]);
        this.newsList.push(response.data[proj])
      }
      console.log(response.data);
      console.log(this.newsList);
    },
    openNewsDetails(news) {
      this.selectedNews = news;
      this.showNewsDetails = true;
    },
    closeNewsDetails() {
      this.showNewsDetails = false;
      this.selectedNews = null;
    },
    getPopularityColor(popularity) {
      if (popularity >= 80) return 'linear-gradient(90deg, #48bb78, #38a169)';
      if (popularity >= 60) return 'linear-gradient(90deg, #ecc94b, #dd6b20)';
      return 'linear-gradient(90deg, #e53e3e, #c53030)';
    },
    goToProject(projectId) {
      this.closeNewsDetails();
      this.$router.push(`/projects/${projectId}`);
    }
  }
}
</script>

<style scoped>
.news-container {
  padding: 20px;
  padding-top: 90px;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
}

/* Заголовок новостей */
.news-header {
  margin-bottom: 30px;
}

.news-header h1 {
  font-size: 2.2rem;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #48bb78, #38a169);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
}

.news-subtitle {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.1rem;
  margin-bottom: 20px;
}

/* Сетка новостей */
.news-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}

/* Карточка новости */
.news-card {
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

.news-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
  border-color: rgba(72, 187, 120, 0.3);
}

.news-image {
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
}

.news-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.7));
}

.news-category {
  position: absolute;
  top: 15px;
  left: 15px;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  z-index: 2;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-size: 0.8rem;
}

.news-category.projects {
  background: rgba(144, 197, 231, 0.2);
  color: #90c5e7;
  border: 1px solid rgba(144, 197, 231, 0.4);
}

.news-category.технологии {
  background: rgba(206, 147, 216, 0.2);
  color: #cea3d8;
  border: 1px solid rgba(206, 147, 216, 0.4);
}

.news-category.недвижимость {
  background: rgba(72, 187, 120, 0.2);
  color: #48bb78;
  border: 1px solid rgba(72, 187, 120, 0.4);
}

.news-date {
  position: absolute;
  bottom: 15px;
  right: 15px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  z-index: 2;
}

.news-date .day {
  font-size: 1.4rem;
  font-weight: 700;
  color: white;
}

.news-date .month {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
}

.news-content {
  padding: 20px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.news-content h3 {
  color: white;
  font-size: 1.4rem;
  margin-bottom: 12px;
  line-height: 1.3;
  transition: color 0.3s;
}

.news-card:hover .news-content h3 {
  color: #48bb78;
}

.news-excerpt {
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  margin-bottom: 15px;
  flex-grow: 1;
}

.news-meta {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;
  margin-top: auto;
}

.author, .reading-time {
  display: flex;
  align-items: center;
  gap: 6px;
}

.popularity-bar {
  margin-top: 15px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.popularity-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 5px;
}

.bar-container {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}

/* Модальное окно новости */
.news-modal-overlay {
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
  overflow-y: auto; /* Добавлено для прокрутки всего окна */
  padding: 20px;
}

.news-modal {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  width: 90%;
  max-width: 900px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  position: relative;
  max-height: 90vh; /* Ограничение высоты */
  display: flex;
  flex-direction: column; /* Важно для правильной работы flex-элементов */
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
  flex-shrink: 0; /* Не сжимается */
}

.modal-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.8));
}

.modal-content {
  padding: 30px;
  flex: 1 1 auto; /* Растягивается и сжимается */
  overflow-y: auto; /* Добавлена прокрутка */
  max-height: calc(90vh - 350px); /* Максимальная высота с учетом header и footer */
}

.modal-content h2 {
  color: white;
  font-size: 2.2rem;
  margin-bottom: 15px;
  line-height: 1.3;
}

.news-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 25px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.95rem;
}

.news-meta > div {
  display: flex;
  align-items: center;
  gap: 8px;
}

.news-full-content {
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
  font-size: 1.05rem;
  margin-bottom: 25px;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 15px 30px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0; /* Не сжимается */
}

.share-btn, .read-more-btn {
  padding: 12px 25px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  flex: 1;
}

.share-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.read-more-btn {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  flex: 1;
}

.read-more-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(72, 187, 120, 0.3);
}

/* Адаптивность */
@media (max-width: 992px) {
  .news-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
  
  .modal-content {
    padding: 25px;
  }
}

@media (max-width: 768px) {
  .news-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-header {
    height: 250px;
  }
  
  .modal-content h2 {
    font-size: 1.8rem;
  }
  
  .modal-content {
    max-height: calc(90vh - 300px); /* Корректировка для мобильных */
  }
}

/* Для иконок Font Awesome */
i {
  transition: all 0.2s ease;
}
</style>