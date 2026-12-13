import axios from 'axios'

const clientApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

clientApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict'
      window.location.href = '/login.html'
    }
    return Promise.reject(error)
  }
)

export default clientApi
