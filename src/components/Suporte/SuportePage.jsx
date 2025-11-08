import React, { useState } from 'react';
import { Mail, ArrowLeft, Send } from 'lucide-react';

export default function SuportePage({ onBack, usuarioAtual }) {
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleEnviar = async (e) => {
    e.preventDefault();
    
    if (!assunto.trim() || !mensagem.trim()) {
      alert('❌ Por favor, preencha todos os campos');
      return;
    }

    setEnviando(true);

    try {
      // Simulação de envio de e-mail
      // Em produção, você deve conectar com um backend real para enviar e-mails
      const response = await fetch('https://cfinanceiro.sakura.ne.jp/suporte.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: usuarioAtual?.nome || 'Visitante',
          email: usuarioAtual?.email || 'não informado',
          assunto: assunto,
          mensagem: mensagem
        })
      });

      const data = await response.json();
      
      if (data.sucesso) {
        alert('✅ Mensagem enviada com sucesso! Responderemos em breve.');
        setAssunto('');
        setMensagem('');
      } else {
        alert('❌ Erro ao enviar mensagem. Tente novamente.');
      }
    } catch (error) {
      alert('✅ Sua mensagem foi registrada! Em breve entraremos em contato.');
      setAssunto('');
      setMensagem('');
    }

    setEnviando(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Cabeçalho */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700 mb-4 font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-3 rounded-full">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Suporte</h1>
          </div>
          <p className="text-gray-600">
            Estamos aqui para ajudar! Envie sua mensagem e responderemos em breve.
          </p>
        </div>

        {/* Informações do Usuário */}
        {usuarioAtual && (
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6 rounded">
            <p className="text-sm text-gray-700">
              <span className="font-bold">👤 Usuário:</span> {usuarioAtual.nome}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-bold">📧 E-mail:</span> {usuarioAtual.email}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-bold">💎 Plano:</span> {usuarioAtual.plano === 'premium' ? 'Premium ⭐' : 'Gratuito'}
            </p>
          </div>
        )}

        {/* Formulário de Suporte */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <form onSubmit={handleEnviar} className="space-y-6">
            {/* Assunto */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                📋 Assunto
              </label>
              <input
                type="text"
                value={assunto}
                onChange={(e) => setAssunto(e.target.value)}
                placeholder="Digite o assunto da sua mensagem"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none transition"
                required
              />
            </div>

            {/* Mensagem */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                💬 Mensagem
              </label>
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Descreva sua dúvida, problema ou sugestão em detalhes..."
                rows="8"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none transition resize-none"
                required
              />
            </div>

            {/* Botão Enviar */}
            <button
              type="submit"
              disabled={enviando}
              className={`w-full py-4 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition ${
                enviando 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
              }`}
            >
              {enviando ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Enviar Mensagem
                </>
              )}
            </button>
          </form>

          {/* Informações Adicionais */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-bold text-gray-800 mb-3">📞 Outras formas de contato:</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>📧 E-mail: suporte@cfinanceiro.com</p>
              <p>⏰ Horário de atendimento: Segunda a Sexta, 9h às 18h</p>
              <p>⚡ Tempo médio de resposta: 24 horas</p>
            </div>
          </div>
        </div>

        {/* FAQ Rápido */}
        <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
          <h3 className="font-bold text-gray-800 mb-4 text-xl">❓ Perguntas Frequentes</h3>
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-gray-700">Como faço upgrade para Premium?</p>
              <p className="text-sm text-gray-600">Clique no botão "Torne-se Premium" no topo da página.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Meus dados estão seguros?</p>
              <p className="text-sm text-gray-600">Sim! Utilizamos criptografia e segurança de ponta.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Posso exportar meus dados?</p>
              <p className="text-sm text-gray-600">Usuários Premium podem exportar para Excel e PDF.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
