'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

// 🔥 UPDATED: Interface dengan skills
interface Talent {
  id: number;
  nama: string;
  prodi: string;
  angkatan: string;
  foto?: string | null;
  skills?: Array<{  // 🔥 NEW: Skills field
    id: number;
    nama_skill: string;
    level: string;
  }>;
}

export default function HomePage() {
  const router = useRouter();
  const [talents, setTalents] = useState<Talent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Fetch featured talents (latest 6)
    const fetchTalents = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/talents/public/list/?limit=6'
        );
        const data = await response.json();
        console.log('Fetched talents:', data.results); // 🔥 Debug log
        setTalents(data.results || []);
      } catch (error) {
        console.error('Error fetching talents:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTalents();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/talents?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/talents');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header/Navbar */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              T
            </div>
            <span className="text-xl font-bold text-gray-900">Talenta Mahasiswa</span>
          </div>
          <nav className="hidden md:flex gap-8">
            <Link href="/" className="text-gray-900 font-medium hover:text-blue-600 transition">
              Home
            </Link>
            <Link href="/talents" className="text-gray-600 hover:text-blue-600 transition">
              Talents
            </Link>
            <Link href="/about" className="text-gray-600 hover:text-blue-600 transition">
              About
            </Link>
            <Link href="/contact" className="text-gray-600 hover:text-blue-600 transition">
              Contact
            </Link>
          </nav>
          <Link
            href="/login"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">
            Talenta Mahasiswa UMS
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-3xl mx-auto">
            Temukan dan showcase talenta terbaik dari mahasiswa Universitas Muhammadiyah Surakarta
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Cari talent, skill, atau prodi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-6 py-4 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-300 shadow-lg"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition shadow-lg"
              >
                🔍 Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Featured Talents Section */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Featured Talents
              </h2>
              <p className="text-gray-600">
                Mahasiswa berbakat yang siap berkontribusi
              </p>
            </div>
            <Link
              href="/talents"
              className="text-blue-600 font-semibold hover:text-blue-700 transition flex items-center gap-2"
            >
              View All
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-xl shadow-md p-6 animate-pulse">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-4">
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-16"></div>
                    <div className="flex gap-2">
                      <div className="h-7 bg-gray-200 rounded w-20"></div>
                      <div className="h-7 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : talents.length === 0 ? (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg text-center">
              <p className="font-medium">⚠️ Error loading talents</p>
              <p className="text-sm mt-1">Network Error - Backend tidak terhubung</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {talents.map((talent) => (
                <Link
                  key={talent.id}
                  href={`/talents/${talent.id}`}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:-translate-y-1 group"
                >
                  {/* Profile Section */}
                  <div className="flex items-center gap-4 mb-4">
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

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                        {talent.nama}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">{talent.prodi}</p>
                    </div>
                  </div>

                  {/* Angkatan Badge */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                      📅 Angkatan {talent.angkatan}
                    </span>
                  </div>

                  {/* 🔥 NEW: Skills Section */}
                  {talent.skills && talent.skills.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {talent.skills.map((skill) => (
                          <span
                            key={skill.id}
                            className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium
                              ${skill.level === 'Expert' || skill.level === 'Mahir'
                                ? 'bg-green-100 text-green-800'
                                : skill.level === 'Intermediate'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'}
                            `}
                          >
                            {skill.nama_skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* View Profile Link */}
                  <div className="pt-4 border-t border-gray-100">
                    <span className="text-sm text-blue-600 group-hover:text-blue-700 font-medium inline-flex items-center gap-1">
                      View Profile
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Talenta Mahasiswa</h3>
            <p className="text-gray-400 text-sm">
              Platform showcase untuk mahasiswa UMS berbakat. Temukan talenta terbaik dan saling
              berkontribusi dalam ekosistem inovasi.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2">
              <Link href="/" className="text-gray-400 hover:text-blue-400 transition text-sm">
                Home
              </Link>
              <Link href="/talents" className="text-blue-400 hover:text-blue-300 transition text-sm">
                Explore Talents
              </Link>
              <Link href="/about" className="text-gray-400 hover:text-blue-400 transition text-sm">
                About Us
              </Link>
              <Link href="/contact" className="text-gray-400 hover:text-blue-400 transition text-sm">
                Contact
              </Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-blue-400 transition">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
          © 2025 Talenta Mahasiswa UMS. All rights reserved. | Error Makers Team
        </div>
      </footer>
    </div>
  );
}
