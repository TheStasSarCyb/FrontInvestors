import axios from 'axios';

const API_URL = 'https://api.aiwa-capital.com' + '/user/';

class AuthService {

  getRefferals(user_id){
    return axios.get(API_URL + `referrals/${user_id}`, { withCredentials: true });
  }

  getUserTransactions(user_id){
    return axios.get(API_URL + `${user_id}/transactions`, { withCredentials: true });
    }

  getUsersProjects(user_id){
    return axios.get(API_URL + `projects/${user_id}`, { withCredentials: true });
    }

  getProjects() {
      return axios.get(API_URL + 'allprojects', { withCredentials: true });
    }
  
  login(email, password) {
    return axios.post(API_URL + 'login', { email, password }, { 
      withCredentials: true 
    });
  }

  updateUserTg(user_id, tg){
    return axios.post(API_URL + 'updateUserTg', { user_id: user_id, tg: tg}, { 
      withCredentials: true 
    });
  }

  userNewProject(user_id, project_id, amount){
    return axios.post(API_URL + 'userNewProject', { user_id: user_id, project_id: project_id, amount: amount }, { 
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

  registerWithVerification(email, password, name, phone) {
    return axios.post(API_URL + 'register-with-verification', {
      email,
      password,
      name,
      phone
    }, {
      withCredentials: true
    });
  }

  verifyRegistration(email, emailCode) {
    return axios.post(API_URL + 'verify-registration', {
      email,
      email_code: emailCode,
      // sms_code: smsCode
    }, {
      withCredentials: true
    });
  }

  resendVerificationCodes(email, phone) {
    return axios.post(API_URL + 'resend-verification', {
      email,
      phone
    }, {
      withCredentials: true
    });
  }
}

export default new AuthService();