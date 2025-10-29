import React, { useState, useCallback, FormEvent } from 'react';
import { AtSymbolIcon, CloseIcon } from './icons';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState<string>('');

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    onLogin(email);
  }, [email, onLogin]);

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" 
        aria-modal="true" 
        role="dialog"
        onClick={onClose}
    >
      <div 
        className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md relative animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            aria-label="Close login modal"
        >
          <CloseIcon className="h-6 w-6" />
        </button>
        
        <div className="text-center">
            <h2 className="text-2xl font-bold text-white">Login</h2>
            <p className="mt-2 text-sm text-gray-400">
                Masukkan email untuk menyimpan dan memuat riwayat pekerjaan Anda.
            </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
                <label htmlFor="email-input" className="sr-only">Email</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <AtSymbolIcon className="h-5 w-5 text-gray-500"/>
                    </div>
                    <input
                        id="email-input"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@contoh.com"
                        required
                        className="w-full p-3 pl-10 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-shadow duration-200"
                        autoFocus
                    />
                </div>
            </div>
            <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200"
            >
                Login & Lanjutkan
            </button>
        </form>
         <p className="mt-4 text-center text-xs text-gray-500">
            Riwayat hanya disimpan di browser lokal Anda. Tidak ada data yang dikirim ke server.
        </p>
      </div>
    </div>
  );
};

export default LoginModal;
