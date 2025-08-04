import axios from 'axios';

const api = axios.create({
  baseURL: 'https://psychic-doodle-pjqr4j659r99h5xx-8000.app.github.dev',
  withCredentials: true,
  timeout: 10000
});

// Перехватчик запросов
api.interceptors.request.use(config => {
  // Добавляем CSRF токен в заголовок
  const csrfToken = document.cookie
    .split('; ')
    .find(row => row.startsWith('csrf_token='))
    ?.split('=')[1];
  
  if (csrfToken) {
    config.headers['X-CSRF-TOKEN'] = csrfToken;
  }
  
  return config;
});

// Перехватчик ответов
api.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    const originalRequest = error.config;
    
    // Если получили 401 и запрос не был повторной попыткой
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Пытаемся обновить токен
        await axios.post(
          process.env.VUE_APP_API_URL + '/api/auth/refresh', 
          {}, 
          { withCredentials: true }
        );
        
        // Повторяем исходный запрос
        return api(originalRequest);
      } catch (refreshError) {
        // Если обновление токена не удалось, выходим
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;