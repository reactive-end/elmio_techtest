import axios from 'axios'

/**
 * Instancia configurada de Axios para comunicación con el backend
 * Incluye interceptor para manejo de errores del servidor
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Interceptor de respuesta para extraer mensajes de error del backend
 * Transforma los mensajes de error de la API en mensajes legibles
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.message) {
      const backendMessage = Array.isArray(error.response.data.message)
        ? error.response.data.message.join(', ')
        : error.response.data.message
      
      error.message = backendMessage
    }
    return Promise.reject(error)
  }
)
