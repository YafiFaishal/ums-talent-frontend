// types/index.ts

export interface Skill {
    id: number;
    nama_skill: string;
    level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
    created_at: string;
}

export interface Experience {
    id: number;
    judul: string;
    deskripsi: string;
    tahun: string;
    created_at: string;
}

export interface User {
    id: number;
    username: string;
    email: string;
}

export interface LoginResponse {
    access: string;
    refresh: string;
    user: User;
}
