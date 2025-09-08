// src/services/adminService.js
import axios from 'axios';

const API_URL = 'https://api.aiwa-capital.com' + '/api/admin/';

class AdminService {
  getProjectsUsers() {
    return axios.get(API_URL + 'projectsusers', { withCredentials: true });
  }
  deleteProjectsUser(id) {
    return axios.delete(API_URL + `projectsusers/${id}`, { withCredentials: true });
  }
  // ===== Аутентификация администратора =====
  sendVerificationCode(email, password) {
    return axios.post(API_URL + 'auth/send-code', { email, password }, {
      withCredentials: true
    });
  }

  resendVerificationCode(email) {
    return axios.post(API_URL + 'auth/resend-code', { email }, {
      withCredentials: true
    });
  }

  verifyCode(token, code) {
    return axios.post(API_URL + 'auth/verify-code', { token, code }, {
      withCredentials: true
    });
  }

  // ===== Управление новостями =====
  getNews() {
    return axios.get(API_URL + 'news', { withCredentials: true });
  }

  createNews(newsData) {
    const response = axios.post(API_URL + 'news', newsData, { withCredentials: true });

    return response;
  }

  updateNews(id, newsData) {
    return axios.put(API_URL + `news/${id}`, newsData, { withCredentials: true });
  }

  createTransaction(userId, type, amount) {
    return axios.post(API_URL+`admin/transactions`, {userId, type, amount }, {withCredentials: true})
  }

  deleteNews(id) {
    return axios.delete(API_URL + `news/${id}`, { withCredentials: true });
  }

  // ===== Управление проектами =====
  getProjects() {
    return axios.get(API_URL + 'projects', { withCredentials: true });
  }

  createProject(projectData) {
    const response = axios.post(API_URL + 'projects', projectData, { withCredentials: true });
    // let res;
    // response.then(data => {
    //   console.log('Полученные данные:', data.data.id);
    //   res = data.data.id;
    // })
    return response
  }

  updateProject(id, projectData) {
    return axios.put(API_URL + `projects/${id}`, projectData, { withCredentials: true });
  }

  activeProject(id){
    return axios.put(API_URL + `projects/${id}`, { withCredentials: true });
  }

  deleteProject(id) {
    return axios.delete(API_URL + `projects/${id}`, { withCredentials: true });
  }

  // ===== Пользователи и транзакции =====
  getUsers() {
    return axios.get(API_URL + 'users', { withCredentials: true });
  }

  getTransactions() {
    return axios.get(API_URL + 'transactions', { withCredentials: true });
  }

  updateUserBalance(userId, balance) {
    return axios.post(API_URL + `users/${userId}/balance`, { balance }, {
      withCredentials: true
    });
  }

  // ===== Подтверждение действий =====
  sendConfirmCode(id, typ) {
    return axios.post(API_URL + 'auth/send-confirm-code', {id, typ}, {
      withCredentials: true
    });
  }

  confirmAction(id, typ, code) {
    const response = axios.post(API_URL + 'auth/confirm-action', { id, typ, code }, {
      withCredentials: true
    });
    console.log(id, typ, code)
    return response
  }
}

export default new AdminService();
