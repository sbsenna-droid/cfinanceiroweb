import React, { useState } from 'react';

export default function RecoverPage({ onBack }) {
  const [email, setEmail] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 text-purple-600">Recuperar Senha</h1>
        
        <p className="text-center text-gray-600 mb-6">Digite seu email para receber instruções de recuperação</p>
        
        <input 
          type="email" 
          placeholder="seu@email.com" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg mb-6 focus:border-purple-600 focus:outline-none" 
        />
        
        <button 
          onClick={() => {
            if (email) {
              alert(`✅ Email enviado para ${email} com instruções para recuperar sua senha`);
              onBack();
            } else {
              alert('❌ Digite um email válido');
            }
          }} 
          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 mb-4"
        >
          Enviar Link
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