'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../lib/api';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        password_confirm: '',
        nama: '',
        nim: '',
        prodi: '',
        angkatan: '',
        email: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
        // Clear error saat user mulai mengetik
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: '',
            });
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        // Validasi Username
        if (!formData.username.trim()) {
            newErrors.username = 'Username wajib diisi';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username minimal 3 karakter';
        }

        // Validasi Nama
        if (!formData.nama.trim()) {
            newErrors.nama = 'Nama lengkap wajib diisi';
        }

        // Validasi NIM
        if (!formData.nim.trim()) {
            newErrors.nim = 'NIM wajib diisi';
        }

        // Validasi Angkatan
        if (!formData.angkatan.trim()) {
            newErrors.angkatan = 'Angkatan wajib diisi';
        } else if (!/^\d{4}$/.test(formData.angkatan)) {
            newErrors.angkatan = 'Angkatan harus 4 digit tahun (contoh: 2024)';
        }

        // Validasi Prodi
        if (!formData.prodi.trim()) {
            newErrors.prodi = 'Program Studi wajib diisi';
        }

        // Validasi Email
        if (!formData.email.trim()) {
            newErrors.email = 'Email wajib diisi';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Format email tidak valid';
        }

        // Validasi Password
        if (!formData.password) {
            newErrors.password = 'Password wajib diisi';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password minimal 6 karakter';
        }

        // Validasi Confirm Password
        if (!formData.password_confirm) {
            newErrors.password_confirm = 'Konfirmasi password wajib diisi';
        } else if (formData.password_confirm.length < 6) {
            newErrors.password_confirm = 'Konfirmasi password minimal 6 karakter';
        } else if (formData.password !== formData.password_confirm) {
            newErrors.password_confirm = 'Password tidak cocok';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validasi form sebelum submit
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/register/', formData);

            if (response.data.tokens) {
                localStorage.setItem('access_token', response.data.tokens.access);
                localStorage.setItem('refresh_token', response.data.tokens.refresh);
                localStorage.setItem('user', JSON.stringify(response.data.user));
            }

            alert('Registrasi berhasil!');
            router.push('/login');
        } catch (err: any) {
            // Handle error dari backend
            if (err.response?.data) {
                const backendErrors: Record<string, string> = {};

                // Map error dari backend ke state errors
                Object.keys(err.response.data).forEach((key) => {
                    if (Array.isArray(err.response.data[key])) {
                        backendErrors[key] = err.response.data[key][0];
                    } else {
                        backendErrors[key] = err.response.data[key];
                    }
                });

                setErrors(backendErrors);
            } else {
                setErrors({ general: 'Registrasi gagal! Silakan coba lagi.' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-8">
            <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Register Mahasiswa
                    </h1>
                    <p className="text-gray-600">UMS Talent Hub</p>
                </div>

                {/* General Error Alert */}
                {errors.general && (
                    <div className="mb-6 p-4 bg-red-100 border border-red-400 rounded-lg">
                        <p className="text-red-700 text-sm">{errors.general}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Username */}
                    <div>
                        <label htmlFor="username" className="block text-gray-700 font-semibold mb-2">
                            Username
                        </label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.username
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="Masukkan username"
                        />
                        {errors.username && (
                            <p className="mt-1 text-sm text-red-600">{errors.username}</p>
                        )}
                    </div>

                    {/* Nama */}
                    <div>
                        <label htmlFor="nama" className="block text-gray-700 font-semibold mb-2">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            id="nama"
                            name="nama"
                            value={formData.nama}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.nama
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="Masukkan nama lengkap"
                        />
                        {errors.nama && (
                            <p className="mt-1 text-sm text-red-600">{errors.nama}</p>
                        )}
                    </div>

                    {/* NIM & Angkatan */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="nim" className="block text-gray-700 font-semibold mb-2">
                                NIM
                            </label>
                            <input
                                type="text"
                                id="nim"
                                name="nim"
                                value={formData.nim}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.nim
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                placeholder="NIM"
                            />
                            {errors.nim && (
                                <p className="mt-1 text-sm text-red-600">{errors.nim}</p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="angkatan" className="block text-gray-700 font-semibold mb-2">
                                Angkatan
                            </label>
                            <input
                                type="text"
                                id="angkatan"
                                name="angkatan"
                                value={formData.angkatan}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.angkatan
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                    }`}
                                placeholder="2024"
                            />
                            {errors.angkatan && (
                                <p className="mt-1 text-sm text-red-600">{errors.angkatan}</p>
                            )}
                        </div>
                    </div>

                    {/* Prodi */}
                    <div>
                        <label htmlFor="prodi" className="block text-gray-700 font-semibold mb-2">
                            Program Studi
                        </label>
                        <input
                            type="text"
                            id="prodi"
                            name="prodi"
                            value={formData.prodi}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.prodi
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="Computer Science"
                        />
                        {errors.prodi && (
                            <p className="mt-1 text-sm text-red-600">{errors.prodi}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.email
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="haisemuaa@ums.ac.id"
                        />
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="password" className="block text-gray-700 font-semibold mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.password
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="Minimal 6 karakter"
                        />
                        {errors.password && (
                            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label htmlFor="password_confirm" className="block text-gray-700 font-semibold mb-2">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            id="password_confirm"
                            name="password_confirm"
                            value={formData.password_confirm}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent text-gray-900 ${errors.password_confirm
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }`}
                            placeholder="Konfirmasi password"
                        />
                        {errors.password_confirm && (
                            <p className="mt-1 text-sm text-red-600">{errors.password_confirm}</p>
                        )}
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed mt-6"
                    >
                        {loading ? 'Loading...' : 'Register'}
                    </button>
                </form>

                {/* Footer Links */}
                <div className="mt-6 space-y-2 text-center">
                    <p className="text-gray-600 text-sm">
                        Sudah punya akun?{' '}
                        <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                            Login di sini
                        </Link>
                    </p>
                    <Link
                        href="/"
                        className="block text-blue-600 hover:text-blue-700 transition"
                    >
                        ← Kembali ke Homepage
                    </Link>
                </div>
            </div>
        </div>
    );
}
