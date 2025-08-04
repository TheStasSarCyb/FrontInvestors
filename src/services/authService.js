import axios from 'axios';

const API_URL = 'https://psychic-doodle-pjqr4j659r99h5xx-8000.app.github.dev' + '/api/auth/';

class AuthService {
  login(email, password) {
    return axios.post(API_URL + 'login', { email, password }, { 
      withCredentials: true 
    });
  }

  register(email, password, name) {
    return axios.post(API_URL + 'register', { email, password, name }, { 
      withCredentials: true 
    });
  }

  refreshToken() {
    return axios.post(API_URL + 'refresh', {}, { 
      withCredentials: true 
    });
  }

  getCurrentUser() {
    return axios.get(API_URL + 'user', { 
      withCredentials: true 
    });
  }

  logout() {
    return axios.post(API_URL + 'logout', {}, { 
      withCredentials: true 
    });
  }
}

export default new AuthService();