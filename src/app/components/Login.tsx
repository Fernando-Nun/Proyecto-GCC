import { useState } from 'react';
import { LogIn } from 'lucide-react';
import { User } from '../types';
import logoGCC from 'figma:asset/4d5cd00bf0580d53cc8d651e3e7e0181509b1b8d.png';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Usuarios de ejemplo (en producción esto vendría de una base de datos)
  const users: Record<string, { password: string; user: User }> = {
    'admin': {
      password: 'admin123',
      user: { id: '1', name: 'Administrador', role: 'admin' }
    },
    'buyer1': {
      password: 'buyer123',
      user: { id: '2', name: 'Comprador 1', role: 'buyer', buyerName: 'Juan Pérez' }
    },
    'buyer2': {
      password: 'buyer123',
      user: { id: '3', name: 'Comprador 2', role: 'buyer', buyerName: 'María González' }
    },
    'buyer3': {
      password: 'buyer123',
      user: { id: '4', name: 'Comprador 3', role: 'buyer', buyerName: 'Carlos Rodríguez' }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const userCredentials = users[username.toLowerCase()];
    if (userCredentials && userCredentials.password === password) {
      onLogin(userCredentials.user);
    } else {
      setError('Usuario o contraseña incorrectos');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-8">
          <img src={logoGCC} alt="GCC Logo" className="w-24 h-24 object-contain" />
        </div>

        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Sistema de Gestión de Órdenes
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Ingresa tus credenciales para continuar
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Usuario
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Ingresa tu usuario"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Ingresa tu contraseña"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#1e3a8a] text-white py-3 rounded-lg font-semibold hover:bg-[#1e40af] transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            Iniciar Sesión
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 text-center mb-2">Usuarios de prueba:</p>
          <div className="text-xs text-gray-500 space-y-1">
            <p><strong>Admin:</strong> admin / admin123</p>
            <p><strong>Buyer:</strong> buyer1, buyer2, buyer3 / buyer123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
