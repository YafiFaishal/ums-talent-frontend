'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// 🔥 UPDATED: Interface dengan skills
interface SkillObject {
    id: number;
    nama_skill: string;
    level: string;
    created_at: string;
}

interface Talent {
    id: number;
    nama: string;
    prodi: string;
    angkatan: string;
    foto?: string | null;
    skills?: SkillObject[]; // 🔥 ADDED
}

export default function TalentsListPage() {
    const router = useRouter();
    const [talents, setTalents] = useState<Talent[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [count, setCount] = useState(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTalents = async () => {
            setLoading(true);
            setError(null);

            try {
                const params = new URLSearchParams();
                if (search) params.append('search', search);

                const response = await fetch(
                    `http://127.0.0.1:8000/api/talents/public/list/?${params}`
                );

                if (!response.ok) {
                    throw new Error('Gagal mengambil data talents');
                }

                const data = await response.json();
                console.log('List data:', data);

                setTalents(data.results || []);
                setCount(data.count || 0);
            } catch (err) {
                console.error('Error fetching talents:', err);
                setError('Gagal memuat data. Silakan coba lagi.');
            } finally {
                setLoading(false);
            }
        };

        // Debounce search
        const timeoutId = setTimeout(() => {
            fetchTalents();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search]);

    if (loading && talents.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading talents...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">UMS Talent Hub</h1>
                    <button
                        onClick={() => router.push('/')}
                        className="px-4 py-2 text-gray-700 hover:text-blue-600 transition font-medium"
                    >
                        ← Home
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 py-8">
                {/* Page Title */}
                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                        Jelajahi Talenta UMS
                    </h2>
                    <p className="text-gray-600">
                        Temukan mahasiswa berbakat dari berbagai program studi
                    </p>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama, prodi, atau angkatan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full px-4 py-3 pl-12 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-900 placeholder:text-gray-400 bg-white"
                        />
                        <svg
                            className="absolute left-4 top-3.5 h-5 w-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                        Ditemukan <strong className="text-blue-600">{count}</strong> talent
                    </p>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                        <p className="font-medium">⚠️ {error}</p>
                    </div>
                )}

                {/* Talents Grid */}
                {talents.length === 0 && !loading ? (
                    <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                        <div className="text-6xl mb-4">🔍</div>
                        <p className="text-gray-600 text-lg font-medium">
                            Tidak ada talent ditemukan
                        </p>
                        <p className="text-gray-500 text-sm mt-2">
                            Coba ubah kata kunci pencarian Anda
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {talents.map((talent) => (
                            <div
                                key={talent.id}
                                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 transform hover:-translate-y-1"
                            >
                                {/* Avatar & Name */}
                                <div className="flex items-center mb-4">
                                    {talent.foto ? (
                                        <img
                                            src={`http://127.0.0.1:8000${talent.foto}?t=${Date.now()}`}
                                            alt={talent.nama}
                                            className="w-16 h-16 rounded-full object-cover shadow-md border-2 border-blue-200"
                                            onError={(e) => {
                                                console.error('Error loading photo for:', talent.nama);
                                                const target = e.target as HTMLImageElement;
                                                target.style.display = 'none';
                                                const parent = target.parentElement;
                                                if (parent) {
                                                    parent.innerHTML = `
                                                        <div class="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                                            ${talent.nama.charAt(0).toUpperCase()}
                                                        </div>
                                                    `;
                                                }
                                            }}
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                                            {talent.nama.charAt(0).toUpperCase()}
                                        </div>
                                    )}

                                    <div className="ml-4 flex-1">
                                        <h3 className="text-xl font-bold text-gray-900 line-clamp-1">
                                            {talent.nama}
                                        </h3>
                                        <p className="text-sm text-gray-600 line-clamp-1">
                                            {talent.prodi}
                                        </p>
                                    </div>
                                </div>

                                {/* Angkatan Badge */}
                                <div className="mb-4">
                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold text-sm">
                                        🎓 Angkatan {talent.angkatan}
                                    </span>
                                </div>

                                {/* 🔥 SKILLS SECTION - NEW! */}
                                {talent.skills && talent.skills.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-xs text-gray-600 font-semibold mb-2 uppercase">
                                            Skills
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {talent.skills.slice(0, 3).map((skill) => (
                                                <span
                                                    key={skill.id}
                                                    className="px-3 py-1 bg-yellow-100 text-yellow-800 
                                                             rounded-full text-xs font-medium"
                                                >
                                                    {skill.nama_skill}
                                                </span>
                                            ))}
                                            {talent.skills.length > 3 && (
                                                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                                    +{talent.skills.length - 3} more
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Detail Button */}
                                <Link
                                    href={`/talents/${talent.id}`}
                                    className="inline-block text-blue-600 hover:text-blue-800 text-sm font-medium transition"
                                >
                                    Lihat Detail →
                                </Link>
                            </div>
                        ))}
                    </div>
                )}

                {/* Loading indicator saat sedang search */}
                {loading && talents.length > 0 && (
                    <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    </div>
                )}
            </main>
        </div>
    );
}
