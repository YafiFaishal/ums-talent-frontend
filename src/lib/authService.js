// src/lib/authService.js
import api from './api';

const authService = {
    // Register
    register: async (userData) => {
        try {
            const response = await api.post('/auth/register/', userData);
            if (response.data.tokens) {
                localStorage.setItem('access_token', response.data.tokens.access);
                localStorage.setItem('refresh_token', response.data.tokens.refresh);
                localStorage.setItem('user', JSON.stringify(response.data.user));
            }
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Login
    login: async (credentials) => {
        try {
            const response = await api.post('/auth/login/', credentials);
            if (response.data.tokens) {
                localStorage.setItem('access_token', response.data.tokens.access);
                localStorage.setItem('refresh_token', response.data.tokens.refresh);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                localStorage.setItem('profile', JSON.stringify(response.data.profile));
            }
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Logout
    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('profile');
    },

    // Get current user
    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    // Get profile
    getProfile: () => {
        const profile = localStorage.getItem('profile');
        return profile ? JSON.parse(profile) : null;
    },

    // Check if logged in
    isLoggedIn: () => {
        return !!localStorage.getItem('access_token');
    },
};

export default authService;
