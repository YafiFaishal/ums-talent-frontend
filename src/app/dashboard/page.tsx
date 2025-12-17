'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface SkillObject {
    id?: number;
    nama_skill: string;
    level: string;
    created_at?: string;
}

// 🔥 EXPERIENCE INTERFACE
interface ExperienceObject {
    id?: number;
    judul: string;
    deskripsi: string;
    tahun: string;
    created_at?: string;
}

interface Profile {
    id: number;
    nama_lengkap: string;
    nim: string;
    prodi: string;
    angkatan: string;
    email: string;
    bio: string;
    foto?: string;
    instagram?: string;
    linkedin?: string;
    github?: string; // 🔥 ADDED GITHUB
    phone?: string;
    skills: SkillObject[];
    experiences: ExperienceObject[];
}

export default function DashboardPage() {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // 🔥 SKILLS MANAGEMENT STATE
    const [showSkillsModal, setShowSkillsModal] = useState(false);
    const [newSkill, setNewSkill] = useState({ nama_skill: '', level: '' });
    const [editingSkill, setEditingSkill] = useState<SkillObject | null>(null);
    const [savingSkill, setSavingSkill] = useState(false);
    const [deletingSkillId, setDeletingSkillId] = useState<number | null>(null);

    // 🔥 EXPERIENCE MANAGEMENT STATE
    const [showExperiencesModal, setShowExperiencesModal] = useState(false);
    const [newExperience, setNewExperience] = useState({ judul: '', deskripsi: '', tahun: '' });
    const [editingExperience, setEditingExperience] = useState<ExperienceObject | null>(null);
    const [savingExperience, setSavingExperience] = useState(false);
    const [deletingExperienceId, setDeletingExperienceId] = useState<number | null>(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    async function fetchDashboard() {
        try {
            const token = localStorage.getItem('access_token');

            if (!token) {
                console.error('❌ No token found, redirecting to login');
                router.push('/login');
                return;
            }

            console.log('✅ Fetching dashboard with token...');

            const response = await fetch('http://127.0.0.1:8000/api/talents/dashboard/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            console.log('📡 Response status:', response.status);

            if (response.status === 401) {
                console.error('❌ Token expired or invalid');
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                router.push('/login');
                return;
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('✅ Dashboard data received:', data);

            // ✅ HANDLE SKILLS PARSING
            let skillsArray: SkillObject[] = [];
            if (typeof data.skills === 'string') {
                skillsArray = data.skills.split(',').map((s: string) => ({
                    nama_skill: s.trim(),
                    level: 'Intermediate'
                }));
            } else if (Array.isArray(data.skills)) {
                skillsArray = data.skills.map((skill: any) => ({
                    id: skill.id,
                    nama_skill: skill.nama || skill.nama_skill,
                    level: skill.level || 'Intermediate',
                    created_at: skill.created_at
                }));
            }

            // 🔥 HANDLE EXPERIENCE PARSING
            let experiencesArray: ExperienceObject[] = [];
            if (Array.isArray(data.experiences)) {
                experiencesArray = data.experiences.map((exp: any) => ({
                    id: exp.id,
                    judul: exp.judul,
                    deskripsi: exp.deskripsi,
                    tahun: exp.tahun,
                    created_at: exp.created_at
                }));
            }

            setProfile({
                id: data.id,
                nama_lengkap: data.nama_lengkap || data.user?.username || 'User',
                nim: data.nim || '-',
                prodi: data.prodi || '-',
                angkatan: data.angkatan || '-',
                email: data.email || data.user?.email || '-',
                bio: data.bio || '',
                foto: data.foto || null,
                instagram: data.instagram || '',
                linkedin: data.linkedin || '',
                github: data.github || '', // 🔥 ADDED
                phone: data.phone || '',
                skills: skillsArray,
                experiences: experiencesArray
            });

            setLoading(false);
        } catch (err: any) {
            console.error('❌ Error fetching dashboard:', err);
            setError(err.message || 'Failed to load dashboard. Please try logging in again.');
            setLoading(false);
        }
    }

    const handleLogout = () => {
        if (confirm('Yakin ingin logout?')) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            router.push('/login');
        }
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('File harus berupa gambar!');
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                alert('Ukuran file maksimal 2MB!');
                return;
            }

            setPhotoFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDeletePhoto = async () => {
        if (!profile?.foto) {
            alert('Tidak ada foto untuk dihapus');
            return;
        }

        if (!confirm('Yakin ingin menghapus foto profile?')) return;

        setDeleting(true);

        try {
            const token = localStorage.getItem('access_token');

            if (!token) {
                router.push('/login');
                return;
            }

            console.log('🗑️ Deleting photo...');

            const response = await fetch('http://127.0.0.1:8000/api/talents/profile/photo/delete/', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Gagal menghapus foto');
            }

            console.log('✅ Photo deleted successfully');
            alert('✅ Foto berhasil dihapus!');

            setProfile({
                ...profile,
                foto: undefined
            });

            setPhotoPreview(null);
            setPhotoFile(null);

            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error deleting photo:', error);
            alert('❌ Gagal menghapus foto: ' + (error.message || 'Silakan coba lagi.'));
        } finally {
            setDeleting(false);
        }
    };

    const handleSave = async () => {
        if (!profile) return;

        setSaving(true);

        try {
            const token = localStorage.getItem('access_token');

            if (!token) {
                router.push('/login');
                return;
            }

            const formData = new FormData();
            formData.append('nama_lengkap', profile.nama_lengkap);
            formData.append('prodi', profile.prodi);
            formData.append('angkatan', profile.angkatan);
            formData.append('email', profile.email);
            formData.append('bio', profile.bio);

            if (profile.instagram) formData.append('instagram', profile.instagram);
            if (profile.linkedin) formData.append('linkedin', profile.linkedin);
            if (profile.github) formData.append('github', profile.github);
            if (profile.phone) formData.append('phone', profile.phone);  // 🔥 ADDED

            if (photoFile) {
                formData.append('foto', photoFile);
            }

            console.log('💾 Saving profile...');

            const response = await fetch('http://127.0.0.1:8000/api/talents/profile/', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData
            });

            if (response.status === 401) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Error response:', errorData);
                throw new Error('Failed to save profile');
            }

            const updatedData = await response.json();
            console.log('✅ Profile saved successfully:', updatedData);

            setProfile({
                ...profile,
                foto: updatedData.foto || profile.foto
            });

            setPhotoFile(null);
            setPhotoPreview(null);

            alert('✅ Profile berhasil disimpan!');
            setIsEditing(false);

            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error saving profile:', error);
            alert('❌ Gagal menyimpan profile: ' + (error.message || 'Silakan coba lagi.'));
        } finally {
            setSaving(false);
        }
    };

    // 🔥 SKILLS MANAGEMENT FUNCTIONS
    const handleAddSkill = async () => {
        if (!newSkill.nama_skill || !newSkill.level) {
            alert('❌ Nama skill dan level harus diisi!');
            return;
        }

        setSavingSkill(true);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch('http://127.0.0.1:8000/api/talents/skills/', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newSkill),
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(JSON.stringify(errorData));
            }

            alert('✅ Skill berhasil ditambahkan!');
            setNewSkill({ nama_skill: '', level: '' });
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error adding skill:', error);
            alert('❌ Gagal menambahkan skill: ' + error.message);
        } finally {
            setSavingSkill(false);
        }
    };

    const handleUpdateSkill = async () => {
        if (!editingSkill || !editingSkill.id) return;

        if (!editingSkill.nama_skill || !editingSkill.level) {
            alert('❌ Nama skill dan level harus diisi!');
            return;
        }

        setSavingSkill(true);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`http://127.0.0.1:8000/api/talents/skills/${editingSkill.id}/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    nama_skill: editingSkill.nama_skill,
                    level: editingSkill.level
                }),
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(JSON.stringify(errorData));
            }

            alert('✅ Skill berhasil diupdate!');
            setEditingSkill(null);
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error updating skill:', error);
            alert('❌ Gagal mengupdate skill: ' + error.message);
        } finally {
            setSavingSkill(false);
        }
    };

    const handleDeleteSkill = async (skillId: number) => {
        if (!confirm('Yakin ingin menghapus skill ini?')) return;

        setDeletingSkillId(skillId);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`http://127.0.0.1:8000/api/talents/skills/${skillId}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Gagal menghapus skill');
            }

            alert('✅ Skill berhasil dihapus!');
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error deleting skill:', error);
            alert('❌ Gagal menghapus skill: ' + error.message);
        } finally {
            setDeletingSkillId(null);
        }
    };

    // 🔥 EXPERIENCE MANAGEMENT FUNCTIONS
    const handleAddExperience = async () => {
        if (!newExperience.judul || !newExperience.tahun) {
            alert('❌ Judul dan tahun harus diisi!');
            return;
        }

        setSavingExperience(true);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch('http://127.0.0.1:8000/api/talents/experiences/', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newExperience),
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(JSON.stringify(errorData));
            }

            alert('✅ Experience berhasil ditambahkan!');
            setNewExperience({ judul: '', deskripsi: '', tahun: '' });
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error adding experience:', error);
            alert('❌ Gagal menambahkan experience: ' + error.message);
        } finally {
            setSavingExperience(false);
        }
    };

    const handleUpdateExperience = async () => {
        if (!editingExperience || !editingExperience.id) return;

        if (!editingExperience.judul || !editingExperience.tahun) {
            alert('❌ Judul dan tahun harus diisi!');
            return;
        }

        setSavingExperience(true);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`http://127.0.0.1:8000/api/talents/experiences/${editingExperience.id}/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    judul: editingExperience.judul,
                    deskripsi: editingExperience.deskripsi,
                    tahun: editingExperience.tahun
                }),
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(JSON.stringify(errorData));
            }

            alert('✅ Experience berhasil diupdate!');
            setEditingExperience(null);
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error updating experience:', error);
            alert('❌ Gagal mengupdate experience: ' + error.message);
        } finally {
            setSavingExperience(false);
        }
    };

    const handleDeleteExperience = async (experienceId: number) => {
        if (!confirm('Yakin ingin menghapus experience ini?')) return;

        setDeletingExperienceId(experienceId);

        try {
            const token = localStorage.getItem('access_token');
            if (!token) {
                router.push('/login');
                return;
            }

            const response = await fetch(`http://127.0.0.1:8000/api/talents/experiences/${experienceId}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.status === 401) {
                router.push('/login');
                return;
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Gagal menghapus experience');
            }

            alert('✅ Experience berhasil dihapus!');
            fetchDashboard();
        } catch (error: any) {
            console.error('❌ Error deleting experience:', error);
            alert('❌ Gagal menghapus experience: ' + error.message);
        } finally {
            setDeletingExperienceId(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
                <div className="text-center bg-white rounded-lg shadow-lg p-8">
                    <p className="text-red-600 text-lg mb-4">❌ {error}</p>
                    <button
                        onClick={() => router.push('/login')}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">Dashboard Mahasiswa</h1>
                    <div className="flex gap-4">
                        <button
                            onClick={() => router.push('/')}
                            className="px-4 py-2 text-gray-700 hover:text-blue-600 transition"
                        >
                            Homepage
                        </button>
                        <button
                            onClick={() => router.push(`/talents/${profile.id}`)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                            Preview Profile
                        </button>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    {/* Header Card */}
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Profile Saya</h2>
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-3">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setPhotoFile(null);
                                        setPhotoPreview(null);
                                        fetchDashboard();
                                    }}
                                    className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition"
                                >
                                    Batal
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Photo Upload Section */}
                    <div className="mb-6 flex flex-col items-center">
                        <div className="relative">
                            <img
                                src={
                                    photoPreview ||
                                    (profile.foto ? `http://127.0.0.1:8000${profile.foto}?t=${Date.now()}` : 'https://via.placeholder.com/150?text=No+Photo')
                                }
                                alt="Profile"
                                className="w-32 h-32 rounded-full object-cover border-4 border-blue-600"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Photo';
                                }}
                            />

                            {isEditing && (
                                <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                    </svg>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                        className="hidden"
                                    />
                                </label>
                            )}

                            {profile.foto && isEditing && (
                                <button
                                    onClick={handleDeletePhoto}
                                    disabled={deleting}
                                    className="absolute top-0 right-0 bg-red-500 text-white p-2 rounded-full cursor-pointer hover:bg-red-600 transition disabled:bg-gray-400"
                                    title="Hapus foto"
                                >
                                    {deleting ? (
                                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </button>
                            )}
                        </div>
                        {photoFile && (
                            <p className="text-sm text-green-600 mt-2">
                                ✅ Foto baru dipilih: {photoFile.name}
                            </p>
                        )}
                    </div>

                    {/* Form */}
                    <div className="space-y-4">
                        {/* Nama */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Nama Lengkap</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.nama_lengkap}
                                    onChange={(e) => setProfile({ ...profile, nama_lengkap: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.nama_lengkap}</p>
                            )}
                        </div>

                        {/* NIM */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">NIM</label>
                            <p className="text-gray-800 text-lg">{profile.nim}</p>
                        </div>

                        {/* Prodi */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Program Studi</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.prodi}
                                    onChange={(e) => setProfile({ ...profile, prodi: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.prodi}</p>
                            )}
                        </div>

                        {/* Angkatan */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Angkatan</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.angkatan}
                                    onChange={(e) => setProfile({ ...profile, angkatan: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.angkatan}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Email</label>
                            {isEditing ? (
                                <input
                                    type="email"
                                    value={profile.email}
                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.email}</p>
                            )}
                        </div>

                        {/* Instagram */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Instagram</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.instagram}
                                    onChange={(e) => setProfile({ ...profile, instagram: e.target.value })}
                                    placeholder="@username"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.instagram || '-'}</p>
                            )}
                        </div>

                        {/* LinkedIn */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">LinkedIn</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.linkedin}
                                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                                    placeholder="https://linkedin.com/in/username"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.linkedin || '-'}</p>
                            )}
                        </div>

                        {/* 🔥 GitHub */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">GitHub</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={profile.github}
                                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                                    placeholder="https://github.com/username"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.github || '-'}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Nomor Telepon</label>
                            {isEditing ? (
                                <input
                                    type="tel"
                                    value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                    placeholder="+62xxxxxxxxxx"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.phone || '-'}</p>
                            )}
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Bio</label>
                            {isEditing ? (
                                <textarea
                                    value={profile.bio}
                                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            ) : (
                                <p className="text-gray-800 text-lg">{profile.bio || 'Belum ada bio'}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* 🔥 SKILLS MANAGEMENT CARD */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Skills Saya</h2>
                        <button
                            onClick={() => setShowSkillsModal(!showSkillsModal)}
                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            {showSkillsModal ? 'Tutup' : 'Kelola Skills'}
                        </button>
                    </div>

                    {/* Skills Display */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        {profile.skills.length > 0 ? (
                            profile.skills.map((skill) => (
                                <div
                                    key={skill.id}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold"
                                >
                                    <span>{skill.nama_skill} - {skill.level}</span>
                                    <button
                                        onClick={() => setEditingSkill(skill)}
                                        className="text-blue-600 hover:text-blue-800"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => skill.id && handleDeleteSkill(skill.id)}
                                        disabled={deletingSkillId === skill.id}
                                        className="text-red-600 hover:text-red-800 disabled:text-gray-400"
                                    >
                                        {deletingSkillId === skill.id ? '⏳' : '🗑️'}
                                    </button>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">Belum ada skills. Klik "Kelola Skills" untuk menambahkan!</p>
                        )}
                    </div>

                    {/* ADD/EDIT SKILL FORM */}
                    {showSkillsModal && (
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">
                                {editingSkill ? '✏️ Edit Skill' : '➕ Tambah Skill Baru'}
                            </h3>

                            <div className="flex gap-3 mb-4">
                                <input
                                    type="text"
                                    placeholder="Nama Skill (ex: React)"
                                    value={editingSkill ? editingSkill.nama_skill : newSkill.nama_skill}
                                    onChange={(e) =>
                                        editingSkill
                                            ? setEditingSkill({ ...editingSkill, nama_skill: e.target.value })
                                            : setNewSkill({ ...newSkill, nama_skill: e.target.value })
                                    }
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                    disabled={savingSkill}
                                />

                                <select
                                    value={editingSkill ? editingSkill.level : newSkill.level}
                                    onChange={(e) =>
                                        editingSkill
                                            ? setEditingSkill({ ...editingSkill, level: e.target.value })
                                            : setNewSkill({ ...newSkill, level: e.target.value })
                                    }
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                    disabled={savingSkill}
                                >
                                    <option value="">Pilih Level</option>
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Expert">Expert</option>
                                </select>

                                {editingSkill ? (
                                    <>
                                        <button
                                            onClick={handleUpdateSkill}
                                            disabled={savingSkill}
                                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
                                        >
                                            {savingSkill ? '⏳' : '✅ Update'}
                                        </button>
                                        <button
                                            onClick={() => setEditingSkill(null)}
                                            className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition"
                                        >
                                            Batal
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={handleAddSkill}
                                        disabled={savingSkill}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
                                    >
                                        {savingSkill ? '⏳ Menambahkan...' : '➕ Tambah'}
                                    </button>
                                )}
                            </div>

                            <p className="text-sm text-gray-600 mt-2">
                                💡 Klik emoji ✏️ di skill untuk mengedit, atau 🗑️ untuk menghapus
                            </p>
                        </div>
                    )}
                </div>

                {/* 🔥 EXPERIENCE MANAGEMENT CARD */}
                <div className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Experience Saya</h2>
                        <button
                            onClick={() => setShowExperiencesModal(!showExperiencesModal)}
                            className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                        >
                            {showExperiencesModal ? 'Tutup' : 'Kelola Experience'}
                        </button>
                    </div>

                    {/* Experience Display */}
                    <div className="space-y-4 mb-6">
                        {profile.experiences.length > 0 ? (
                            profile.experiences.map((exp) => (
                                <div
                                    key={exp.id}
                                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-bold text-gray-900">{exp.judul}</h3>
                                            <p className="text-gray-600 text-sm mt-1">{exp.deskripsi}</p>
                                            <p className="text-gray-500 text-xs mt-2">📅 {exp.tahun}</p>
                                        </div>
                                        <div className="flex gap-2 ml-4">
                                            <button
                                                onClick={() => setEditingExperience(exp)}
                                                className="text-orange-600 hover:text-orange-800 text-xl"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => exp.id && handleDeleteExperience(exp.id)}
                                                disabled={deletingExperienceId === exp.id}
                                                className="text-red-600 hover:text-red-800 disabled:text-gray-400 text-xl"
                                            >
                                                {deletingExperienceId === exp.id ? '⏳' : '🗑️'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 italic">Belum ada experience. Klik "Kelola Experience" untuk menambahkan!</p>
                        )}
                    </div>

                    {/* ADD/EDIT EXPERIENCE FORM */}
                    {showExperiencesModal && (
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">
                                {editingExperience ? '✏️ Edit Experience' : '➕ Tambah Experience Baru'}
                            </h3>

                            <div className="space-y-3 mb-4">
                                {/* Judul */}
                                <input
                                    type="text"
                                    placeholder="Judul (ex: Freelance Web Developer)"
                                    value={editingExperience ? editingExperience.judul : newExperience.judul}
                                    onChange={(e) =>
                                        editingExperience
                                            ? setEditingExperience({ ...editingExperience, judul: e.target.value })
                                            : setNewExperience({ ...newExperience, judul: e.target.value })
                                    }
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900"
                                    disabled={savingExperience}
                                />

                                {/* Deskripsi */}
                                <textarea
                                    placeholder="Deskripsi (ex: Mengembangkan website e-commerce)"
                                    value={editingExperience ? editingExperience.deskripsi : newExperience.deskripsi}
                                    onChange={(e) =>
                                        editingExperience
                                            ? setEditingExperience({ ...editingExperience, deskripsi: e.target.value })
                                            : setNewExperience({ ...newExperience, deskripsi: e.target.value })
                                    }
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900"
                                    disabled={savingExperience}
                                />

                                {/* Tahun */}
                                <input
                                    type="text"
                                    placeholder="Tahun (ex: 2024)"
                                    value={editingExperience ? editingExperience.tahun : newExperience.tahun}
                                    onChange={(e) =>
                                        editingExperience
                                            ? setEditingExperience({ ...editingExperience, tahun: e.target.value })
                                            : setNewExperience({ ...newExperience, tahun: e.target.value })
                                    }
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-900"
                                    disabled={savingExperience}
                                />

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    {editingExperience ? (
                                        <>
                                            <button
                                                onClick={handleUpdateExperience}
                                                disabled={savingExperience}
                                                className="flex-1 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400"
                                            >
                                                {savingExperience ? '⏳ Updating...' : '✅ Update'}
                                            </button>
                                            <button
                                                onClick={() => setEditingExperience(null)}
                                                className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition"
                                            >
                                                Batal
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={handleAddExperience}
                                            disabled={savingExperience}
                                            className="w-full px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition disabled:bg-gray-400"
                                        >
                                            {savingExperience ? '⏳ Menambahkan...' : '➕ Tambah Experience'}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <p className="text-sm text-gray-600 mt-2">
                                💡 Klik emoji ✏️ di experience untuk mengedit, atau 🗑️ untuk menghapus
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
