import axios from 'axios';

const API_URL = 'https://api.aiwa-capital.com' + '/api/auth/';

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