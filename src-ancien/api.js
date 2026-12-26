import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:8080/api',
})

// Transforme une erreur en message lisible
export function errorMessage(error) {
    if (!error.response) {
        return 'Backend injoignable. Vérifiez que Spring Boot est démarré.'
    }
    return error.response.data?.message ?? 'Une erreur est survenue.'
}

export default api