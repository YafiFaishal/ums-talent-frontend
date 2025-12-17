// src/lib/api.ts
import axios from 'axios';
import { Skill, Experience, LoginResponse } from "../types";

const API_BASE_URL = 'http://127.0.0.1:8000/api/talents/';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ✅ Interceptor untuk add token ke setiap request
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('accesstoken');  // ✅ FIXED: accesstoken (tanpa underscore)
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ==================== PUBLIC ENDPOINTS ====================

export const getTalents = (params: any) =>
    api.get('public/list/', { params }); // ?search=...&prodi=...

export const getTalentDetail = (id: string | number) =>
    api.get(`public/detail/${id}/`);

// ==================== AUTH ENDPOINTS ====================

export const login = async (username: string, password: string): Promise<LoginResponse> => {
    const response = await api.post('auth/login/', { username, password });  // ✅ BENAR
    return response.data;
};

export const register = async (username: string, email: string, password: string) => {
    const response = await api.post('auth/register/', { username, email, password });  // ✅ BENAR
    return response.data;
};


// ==================== SKILLS ENDPOINTS ====================

export const getSkills = async (): Promise<Skill[]> => {
    const response = await api.get('skills/');
    return response.data.results || response.data;
};

export const createSkill = async (data: { nama_skill: string; level: string }): Promise<Skill> => {
    const response = await api.post('skills/', data);
    return response.data;
};

export const updateSkill = async (id: number, data: { nama_skill: string; level: string }): Promise<Skill> => {
    const response = await api.put(`skills/${id}/`, data);
    return response.data;
};

export const deleteSkill = async (id: number): Promise<void> => {
    await api.delete(`skills/${id}/`);
};

// ==================== EXPERIENCES ENDPOINTS ====================

export const getExperiences = async (): Promise<Experience[]> => {
    const response = await api.get('experiences/');
    return response.data.results || response.data;
};

export const createExperience = async (data: { judul: string; deskripsi: string; tahun: string }): Promise<Experience> => {
    const response = await api.post('experiences/', data);
    return response.data;
};

export const updateExperience = async (id: number, data: { judul: string; deskripsi: string; tahun: string }): Promise<Experience> => {
    const response = await api.put(`experiences/${id}/`, data);
    return response.data;
};

export const deleteExperience = async (id: number): Promise<void> => {
    await api.delete(`experiences/${id}/`);
};

export default api;
