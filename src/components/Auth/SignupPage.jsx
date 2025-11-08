import React, { useState } from 'react';

export default function SignupPage({ onSignup, onBack }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [plano, setPlano] = useState('gratuito');
  const [errors, setErrors] = useState({});

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validarFormulario = () => {
    const newErrors = {};

    if (!nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }

    if (!validarEmail(email)) {
      newErrors.email = 'Email inválido';
    }

    if (password.length < 4) {
      newErrors.password = 'Senha deve ter no mínimo 4 dígitos';
    }

    if (password !== password2) {
      newErrors.password2 = 'Senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSignup();
    }
  };

  const handleSignup = () => {
    if (validarFormulario()) {
      onSignup(nome, email, password, password2, plano);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-purple-600">Novo Cadastro</h1>

        <input 
          type="text" 
          placeholder="Seu nome completo" 
          value={nome} 
          onChange={(e) => setNome(e.target.value)}
          onKeyPress={handleKeyPress}
          className={`w-full px-4 py-2 border-2 rounded-lg mb-2 focus:outline-none ${errors.nome ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-purple-600'}`}
        />
        {errors.nome && <p className="text-red-500 text-sm mb-4">❌ {errors.nome}</p>}

        <input 
          type="email" 
          placeholder="seu@email.com" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          onKeyPress={handleKeyPress}
          className={`w-full px-4 py-2 border-2 rounded-lg mb-2 focus:outline-none ${errors.email ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-purple-600'}`}
        />
        {errors.email && <p className="text-red-500 text-sm mb-4">❌ {errors.email}</p>}

        <div className="mb-2 relative">
          <input 
            type={showPassword ? "text" : "password"} 
            placeholder="Senha (mínimo 4 dígitos)" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            className={`w-full px-4 py-2 pr-12 border-2 rounded-lg focus:outline-none ${errors.password ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-purple-600'}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-purple-600 font-bold hover:bg-purple-50 rounded text-lg"
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        </div>
        {errors.password && <p className="text-red-500 text-sm mb-4">❌ {errors.password}</p>}

        <div className="mb-2 relative">
          <input 
            type={showPassword2 ? "text" : "password"} 
            placeholder="Confirmar Senha" 
            value={password2} 
            onChange={(e) => setPassword2(e.target.value)}
            onKeyPress={handleKeyPress}
            className={`w-full px-4 py-2 pr-12 border-2 rounded-lg focus:outline-none ${errors.password2 ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-purple-600'}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword2(!showPassword2)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-purple-600 font-bold hover:bg-purple-50 rounded text-lg"
          >
            {showPassword2 ? '👁️' : '👁️‍🗨️'}
          </button>
        </div>
        {errors.password2 && <p className="text-red-500 text-sm mb-6">❌ {errors.password2}</p>}

        {!errors.password2 && password && <p className="text-green-600 text-sm mb-6">✅ Senhas coincidem</p>}

        <label className="block text-gray-700 font-bold mb-4">Escolha seu plano:</label>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div 
            onClick={() => setPlano('gratuito')} 
            className={`p-4 rounded-lg cursor-pointer border-2 text-center ${plano === 'gratuito' ? 'border-purple-600 bg-purple-50' : 'border-gray-300'}`}
          >
            <p className="font-bold">Gratuito</p>
            <p className="text-sm">R$ 0</p>
          </div>
          <div 
            onClick={() => setPlano('premium')} 
            className={`p-4 rounded-lg cursor-pointer border-2 text-center ${plano === 'premium' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300'}`}
          >
            <p className="font-bold">Premium</p>
            <p className="text-sm">R$ 9,90/mês</p>
          </div>
        </div>

        <button 
          onClick={handleSignup} 
          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 mb-4 transition"
        >
          Criar Conta
        </button>

        <button 
          onClick={onBack} 
          className="w-full text-purple-600 text-sm hover:underline"
        >
          Voltar ao Login
        </button>
      </div>
    </div>
  );
}