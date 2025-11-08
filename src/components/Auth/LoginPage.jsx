import React, { useState } from 'react';

export default function LoginPage({ onLogin, onSignup, onRecover }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    
    if (!email || !password) {
      setError('❌ Preencha email e senha');
      return;
    }

    if (password.length < 4) {
      setError('❌ Senha deve ter no mínimo 4 dígitos');
      return;
    }

    onLogin(email, password);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-2 text-purple-600">CFinanceiro</h1>
        <p className="text-center text-gray-600 mb-8">Seu controle financeiro na palma da mão</p>

        {error && <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 rounded">{error}</p>}

        <input 
          type="email" 
          placeholder="seu@email.com" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          onKeyPress={handleKeyPress}
          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg mb-4 focus:border-purple-600 focus:outline-none" 
        />

        <div className="mb-6">
          <div className="flex gap-2">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Senha (mínimo 4 dígitos)" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none" 
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="px-3 py-2 border-2 border-purple-600 text-purple-600 rounded-lg font-bold hover:bg-purple-50 text-sm"
            >
              {showPassword ? 'Ocultar' : 'Ver'}
            </button>
          </div>
        </div>

        <button 
          onClick={handleLogin}
          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 mb-4 transition"
        >
          Entrar
        </button>

        <button 
          onClick={onSignup}
          className="w-full px-4 py-2 text-purple-600 border-2 border-purple-600 rounded-lg font-bold hover:bg-purple-50 mb-2 transition"
        >
          Criar Conta
        </button>

        <button 
          onClick={onRecover}
          className="w-full text-purple-600 text-sm hover:underline"
        >
          Esqueceu a senha?
        </button>
      </div>
    </div>
  );
}