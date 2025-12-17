'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';

interface SkillObject {
    id: number;
    nama_skill: string;
    level: string;
    created_at: string;
}

interface ExperienceObject {
    id: number;
    judul: string;
    deskripsi: string;
    tahun: string;
    created_at: string;
}

interface Talent {
    id: number;
    nama: string;
    nim: string;
    prodi: string;
    angkatan: string;
    email: string;
    bio: string;
    foto?: string | null;
    instagram?: string;
    linkedin?: string;
    github?: string;
    phone?: string;
    skills: SkillObject[];
    experiences: ExperienceObject[];
}

export default function TalentDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const resolvedParams = use(params);

    const [talent, setTalent] = useState<Talent | null>(null);
    const [loading, setLoading] = useState(true);
    const [photoError, setPhotoError] = useState(false);
    const [downloading, setDownloading] = useState(false); // 🔥 STATE UNTUK DOWNLOAD

    useEffect(() => {
        // Fetch dari backend Django (public detail)
        fetch(
            `http://127.0.0.1:8000/api/talents/public/detail/${resolvedParams.id}/`
        )
            .then((res) => {
                if (!res.ok) throw new Error('Talent not found');
                return res.json();
            })
            .then((data) => {
                console.log('Detail data:', data);

                // ✅ HANDLE SKILLS PARSING
                let skillsArray: SkillObject[] = [];
                if (Array.isArray(data.skills)) {
                    skillsArray = data.skills;
                } else if (typeof data.skills === 'string') {
                    skillsArray = data.skills.split(',').map((s: string, idx: number) => ({
                        id: idx,
                        nama_skill: s.trim(),
                        level: 'Intermediate',
                        created_at: new Date().toISOString(),
                    }));
                }

                // 🔥 HANDLE EXPERIENCE PARSING
                let experiencesArray: ExperienceObject[] = [];
                if (Array.isArray(data.experiences)) {
                    experiencesArray = data.experiences.map((exp: any, idx: number) => ({
                        id: exp.id || idx,
                        judul: exp.judul,
                        deskripsi: exp.deskripsi,
                        tahun: exp.tahun,
                        created_at: exp.created_at || new Date().toISOString(),
                    }));
                }

                setTalent({
                    ...data,
                    skills: skillsArray,
                    experiences: experiencesArray,
                });
                setLoading(false);
            })
            .catch((err) => {
                console.error('Error fetching talent:', err);
                setLoading(false);
            });
    }, [resolvedParams.id]);

    // 🔥 FUNCTION DOWNLOAD CV
    const handleDownloadCV = async () => {
        try {
            setDownloading(true);
            console.log('🔥 Starting download CV...');

            const response = await fetch(
                `http://127.0.0.1:8000/api/talents/cv/download/${resolvedParams.id}/`
            );

            if (!response.ok) {
                throw new Error('Failed to download CV');
            }

            // Get PDF blob
            const blob = await response.blob();
            console.log('✅ PDF blob received:', blob.size, 'bytes');

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `CV_${talent?.nama.replace(/\s+/g, '_') || 'Talent'}_${resolvedParams.id}.pdf`;
            document.body.appendChild(a);
            a.click();

            // Cleanup
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            console.log('✅ CV Downloaded successfully!');

        } catch (error) {
            console.error('❌ Error downloading CV:', error);
            alert('Gagal download CV. Silakan coba lagi.');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading...</p>
                </div>
            </div>
        );
    }

    if (!talent) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                    <p className="text-gray-600 mb-6">Talent tidak ditemukan</p>
                    <button
                        onClick={() => router.push('/talents')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        Kembali ke Talents
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">Profile Talent</h1>
                    <button
                        onClick={() => router.push('/talents')}
                        className="px-4 py-2 text-gray-700 font-semibold hover:text-blue-600 transition"
                    >
                        ← Kembali
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-6 py-8">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Header dengan Gradient */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-32"></div>

                    {/* Profile Content */}
                    <div className="px-8 pb-8">
                        {/* Avatar with Photo Support */}
                        <div className="-mt-16 mb-6">
                            <div className="relative">
                                {talent.foto && !photoError ? (
                                    <img
                                        src={`http://127.0.0.1:8000${talent.foto}?t=${Date.now()}`}
                                        alt={talent.nama}
                                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                                        onError={() => {
                                            console.error('Error loading photo:', talent.foto);
                                            setPhotoError(true);
                                        }}
                                    />
                                ) : (
                                    <div className="w-32 h-32 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
                                        <span className="text-5xl font-bold text-white">
                                            {talent.nama.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <h2 className="text-3xl font-bold text-gray-900 mt-4">
                                {talent.nama}
                            </h2>
                            <p className="text-gray-600 text-lg">
                                {talent.prodi} - Angkatan {talent.angkatan}
                            </p>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            {/* NIM */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 font-semibold mb-1">NIM</p>
                                <p className="text-gray-900 font-semibold">{talent.nim}</p>
                            </div>

                            {/* Email */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 font-semibold mb-1">
                                    Email
                                </p>
                                <p className="text-gray-900 font-semibold break-all">
                                    {talent.email}
                                </p>
                            </div>

                            {/* Phone Number */}
                            {talent.phone && (
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-gray-600 text-sm mb-1">Nomor Telepon</p>
                                    <p className="text-gray-900 font-semibold">{talent.phone}</p>
                                </div>
                            )}

                            {/* Prodi */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 font-semibold mb-1">
                                    Program Studi
                                </p>
                                <p className="text-gray-900 font-semibold">{talent.prodi}</p>
                            </div>

                            {/* Angkatan */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600 font-semibold mb-1">
                                    Angkatan
                                </p>
                                <p className="text-gray-900 font-semibold">{talent.angkatan}</p>
                            </div>
                        </div>

                        {/* Bio Section */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Bio</h3>
                            <p className="text-gray-700 leading-relaxed">
                                {talent.bio || 'Belum ada bio'}
                            </p>
                        </div>

                        {/* 🔥 CV DOWNLOAD CARD - TAMBAH INI! */}
                        <div className="mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-blue-600 rounded-lg">
                                        <svg
                                            className="w-8 h-8 text-white"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                        </svg>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">
                                            Download Curriculum Vitae
                                        </h3>
                                        <p className="text-gray-600 mt-1">
                                            CV lengkap dengan skills, experience, dan portfolio dalam format PDF
                                        </p>
                                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <span>Generated: December 16, 2025</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleDownloadCV}
                                    disabled={downloading}
                                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg
                                             hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                                             transition-all duration-200 shadow-md hover:shadow-lg font-semibold
                                             transform hover:scale-105 disabled:transform-none"
                                >
                                    {downloading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            <span>Downloading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                            </svg>
                                            <span>Download PDF</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Social Media Section */}
                        {(talent.instagram || talent.linkedin || talent.github) && (
                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">
                                    Social Media
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {/* Instagram */}
                                    {talent.instagram && (
                                        <a
                                            href={`https://instagram.com/${talent.instagram.replace('@', '')}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:shadow-lg transition-all hover:scale-105"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                            </svg>
                                            <span className="font-semibold">{talent.instagram}</span>
                                        </a>
                                    )}

                                    {/* LinkedIn */}
                                    {talent.linkedin && (
                                        <a
                                            href={
                                                talent.linkedin.startsWith('http')
                                                    ? talent.linkedin
                                                    : `https://linkedin.com/in/${talent.linkedin}`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all hover:shadow-lg hover:scale-105"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                            </svg>
                                            <span className="font-semibold">LinkedIn</span>
                                        </a>
                                    )}

                                    {/* GitHub */}
                                    {talent.github && (
                                        <a
                                            href={
                                                talent.github.startsWith('http')
                                                    ? talent.github
                                                    : `https://github.com/${talent.github}`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-all hover:shadow-lg hover:scale-105"
                                        >
                                            <svg
                                                className="w-5 h-5"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                            </svg>
                                            <span className="font-semibold">GitHub</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Experience Section */}
                        {talent.experiences && talent.experiences.length > 0 && (
                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">
                                    Experience
                                </h3>
                                <div className="space-y-4">
                                    {talent.experiences.map((exp) => (
                                        <div
                                            key={exp.id}
                                            className="border-l-4 border-orange-500 bg-orange-50 p-5 rounded-r-lg hover:shadow-md transition-all hover:bg-orange-100"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h4 className="text-lg font-bold text-gray-900 mb-2">
                                                        {exp.judul}
                                                    </h4>
                                                    <p className="text-gray-700 text-sm mb-3 leading-relaxed">
                                                        {exp.deskripsi}
                                                    </p>
                                                    <div className="flex items-center gap-2">
                                                        <svg
                                                            className="w-4 h-4 text-orange-600"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        <p className="text-orange-600 font-semibold text-sm">
                                                            {exp.tahun}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Skills Section */}
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Skills</h3>
                            {talent.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-3">
                                    {talent.skills.map((skill) => (
                                        <div
                                            key={skill.id}
                                            className="group relative"
                                        >
                                            <span className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105 inline-block">
                                                {skill.nama_skill}
                                            </span>
                                            <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                {skill.level}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">Belum ada skills</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Contact Button */}
                <div className="mt-8 text-center">
                    <a
                        href={`mailto:${talent.email}`}
                        className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl hover:scale-105"
                    >
                        <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Hubungi via Email
                    </a>
                </div>
            </main>
        </div>
    );
}
