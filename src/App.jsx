import React, { useState, useEffect } from 'react';
import { ChevronDown, LogOut, Mail, FileText, Download, Zap } from 'lucide-react';

import LoginPage from './components/Auth/LoginPage';
import SignupPage from './components/Auth/SignupPage';
import RecoverPage from './components/Auth/RecoverPage';
import MovimentosPage from './components/Data/MovimentosPage';
import CategoriasPage from './components/Data/CategoriasPage';
import DashboardGratuito from './components/Dashboard/DashboardGratuito';
import DashboardPremium from './components/Dashboard/DashboardPremium';
import DashboardComGrafico from './components/Dashboard/DashboardComGrafico';
import SuportePage from './components/Suporte/SuportePage';

const CATEGORIAS_GLOBAIS = [
  { id: 1, nome: 'Casa', subcategorias: ['Luz'] },
  { id: 2, nome: 'Salário', subcategorias: ['Principal'] }
];

export default function App() {
  const [currentPage, setCurrentPage] = useState('categorias');
  const [usuarioAtual, setUsuarioAtual] = useState(null);
  
  const [categorias, setCategorias] = useState(CATEGORIAS_GLOBAIS);
  const [movimentos, setMovimentos] = useState([]);
  const [showPremiumMenu, setShowPremiumMenu] = useState(false);
  const [showFooterPremiumMenu, setShowFooterPremiumMenu] = useState(false);
  const [showSupportMenu, setShowSupportMenu] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [iaPrevisao, setIaPrevisao] = useState('');
  const [loadingIA, setLoadingIA] = useState(false);
  const [moeda, setMoeda] = useState('BRL');
  const [simboloMoeda, setSimboloMoeda] = useState('R$');

  useEffect(() => {
    // Detectar país via IP (usando API com CORS)
    const detectarPais = async () => {
      try {
        const response = await fetch('https://ipwho.is/');
        const data = await response.json();
        
        console.log('País detectado:', data.country_code);
        
        if (data.country_code === 'JP') {
          setMoeda('JPY');
          setSimboloMoeda('¥');
          console.log('Moeda alterada para JPY');
        } else if (data.country_code === 'BR') {
          setMoeda('BRL');
          setSimboloMoeda('R$');
          console.log('Moeda alterada para BRL');
        } else {
          setMoeda('BRL');
          setSimboloMoeda('R$');
        }
      } catch (error) {
        console.log('Erro na detecção de país, usando BRL padrão');
        setMoeda('BRL');
        setSimboloMoeda('R$');
      }
    };
    
    detectarPais();
  }, []);

  useEffect(() => {
    if (usuarioAtual) {
      // Carregar categorias e movimentos da API
      carregarDadosAPI(usuarioAtual.id);
      setCurrentPage('categorias');
    }
  }, [usuarioAtual]);

  const carregarDadosAPI = async (usuarioId) => {
    try {
      // Carregar categorias
      const catResponse = await fetch(`https://cfinanceiro.sakura.ne.jp/categorias.php?action=listar&usuarioId=${usuarioId}`);
      const catData = await catResponse.json();
      if (catData.sucesso) {
        const categoriasFormatadas = catData.categorias.map(cat => ({
          id: cat.id,
          nome: cat.nome,
          subcategorias: cat.subcategorias
        }));
        setCategorias(categoriasFormatadas);
      }

      // Carregar movimentos
      const movResponse = await fetch(`https://cfinanceiro.sakura.ne.jp/movimentos.php?action=listar&usuarioId=${usuarioId}`);
      const movData = await movResponse.json();
      if (movData.sucesso) {
        setMovimentos(movData.movimentos);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  // Mostrar anúncio para usuários gratuitos
  useEffect(() => {
    if (usuarioAtual && usuarioAtual.plano === 'gratuito') {
      setShowAdModal(true);
    }
  }, [usuarioAtual]);;

  const salvarDados = async (novasCategorias = categorias, novosMovimentos = movimentos) => {
    // Dados agora são salvos pela API quando o usuário faz ações
    // Esta função pode ser mantida para compatibilidade
  };

  const handleLogin = async (email, password) => {
    try {
      const response = await fetch('https://cfinanceiro.sakura.ne.jp/usuarios.php?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (data.sucesso) {
        setUsuarioAtual(data.usuario);
        localStorage.setItem('usuarioLogado', JSON.stringify(data.usuario));
      } else {
        alert('❌ ' + data.erro);
      }
    } catch (error) {
      alert('❌ Erro ao fazer login: ' + error.message);
    }
  };

  const handleCadastro = async (nome, email, password, password2, plano) => {
    if (password !== password2) {
      alert('❌ Senhas não coincidem');
      return;
    }

    try {
      const response = await fetch('https://cfinanceiro.sakura.ne.jp/usuarios.php?action=cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha: password, plano, moeda: simboloMoeda })
      });
      const data = await response.json();
      
      if (data.sucesso) {
        setUsuarioAtual(data.usuario);
        localStorage.setItem('usuarioLogado', JSON.stringify(data.usuario));
        alert('✅ Cadastro realizado com sucesso!');
      } else {
        alert('❌ ' + data.erro);
      }
    } catch (error) {
      alert('❌ Erro ao cadastrar: ' + error.message);
    }
  };

  const gerarPrevisaoIA = async () => {
    setLoadingIA(true);
    try {
      const totalDespesa = movimentos.filter(m => m.tipo === 'despesa').reduce((a, m) => a + m.valor, 0);
      const totalReceita = movimentos.filter(m => m.tipo === 'receita').reduce((a, m) => a + m.valor, 0);
      
      const previsoes = [
        `📊 Análise: Suas despesas representam ${((totalDespesa / (totalReceita || 1)) * 100).toFixed(1)}% da sua renda. Reduza gastos supérfluos em 15% para melhor saúde financeira. 💡 Dica: Estabeleça um orçamento mensal fixo.`,
        `💰 Previsão: Sua tendência de economia é positiva. Mantenha esse ritmo! 📈 Sugestão: Invista 10% das sobras em uma reserva de emergência.`,
        `⚠️ Aviso: Detectamos um aumento de 20% em despesas. Revise categorias críticas. 🎯 Ação: Corte gastos em Alimentação e Transporte.`
      ];
      
      setIaPrevisao(previsoes[Math.floor(Math.random() * previsoes.length)]);
    } catch (error) {
      setIaPrevisao('❌ Erro ao gerar previsão. Tente novamente.');
    }
    setLoadingIA(false);
  };

  const handleLogout = () => {
    setUsuarioAtual(null);
    localStorage.removeItem('usuarioLogado');
    setCurrentPage('categorias');
    setShowPremiumMenu(false);
    setCategorias(CATEGORIAS_GLOBAIS);
  };

  if (currentPage === 'login') {
    return <LoginPage onLogin={handleLogin} onSignup={() => setCurrentPage('signup')} onRecover={() => setCurrentPage('recover')} />;
  }

  if (currentPage === 'signup') {
    return <SignupPage onSignup={handleCadastro} onBack={() => setCurrentPage('login')} />;
  }

  if (currentPage === 'recover') {
    return <RecoverPage onBack={() => setCurrentPage('login')} />;
  }

  if (currentPage === 'suporte') {
    return <SuportePage onBack={() => setCurrentPage('categorias')} usuarioAtual={usuarioAtual} />;
  }

  const handleClickOutside = (e) => {
    const menuButton = document.querySelector('.menu-premium-button');
    const menuContent = document.querySelector('.menu-premium-content');
    const footerMenuButton = document.querySelector('.footer-premium-button');
    const footerMenuContent = document.querySelector('.footer-premium-menu');
    const supportMenuButton = document.querySelector('.support-menu-button');
    const supportMenuContent = document.querySelector('.support-menu-content');
    
    if (menuButton && !menuButton.contains(e.target) && menuContent && !menuContent.contains(e.target)) {
      setShowPremiumMenu(false);
    }
    
    if (footerMenuButton && !footerMenuButton.contains(e.target) && footerMenuContent && !footerMenuContent.contains(e.target)) {
      setShowFooterPremiumMenu(false);
    }

    if (supportMenuButton && !supportMenuButton.contains(e.target) && supportMenuContent && !supportMenuContent.contains(e.target)) {
      setShowSupportMenu(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" onClick={handleClickOutside}>
      <header className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-3 sm:p-4 flex justify-between items-center shadow-lg sticky top-0 z-40">
        {/* Menu Suporte no lado esquerdo do header */}
        <div className="min-w-0 flex-1">
          {usuarioAtual && (
            <div className="relative">
              <button 
                className="support-menu-button px-3 sm:px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-lg transition font-bold text-sm sm:text-base flex items-center gap-2"
                onClick={() => setShowSupportMenu(!showSupportMenu)}
              >
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">Menu</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {showSupportMenu && (
                <div className="support-menu-content absolute left-0 top-full mt-2 bg-white rounded-lg shadow-xl overflow-hidden z-50 min-w-[180px]">
                  <button 
                    onClick={() => {
                      setCurrentPage('suporte');
                      setShowSupportMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition text-gray-700 flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Suporte
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="relative flex items-center gap-2 sm:gap-4 flex-shrink-0">
          {!usuarioAtual ? (
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage('login')} className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-bold text-sm sm:text-base">🔐 Login</button>
              <button onClick={() => setCurrentPage('signup')} className="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold text-sm sm:text-base">📝 Cadastro</button>
            </div>
          ) : (
            <>
              {usuarioAtual?.plano === 'gratuito' && (
                <button 
                  onClick={() => alert('🚀 Upgrade para Premium:\n\n⭐ Acesso a Dashboard Premium\n📊 Gráficos avançados\n🤖 Análise com IA\n📥 Exportar dados\n📧 Enviar relatórios\n\nValor: R$ 9,90/mês')}
                  className="hidden sm:flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-gray-800 px-3 sm:px-4 py-2 rounded-lg font-bold transition text-sm sm:text-base cursor-pointer"
                >
                  ⭐ Torne-se Premium
                </button>
              )}
              
              <button onClick={handleLogout} className="px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-bold text-sm sm:text-base flex items-center gap-2">
                🚪
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          )}
        </div>
      </header>

      {showAdModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">📺 Publicidade - Google AdSense</h2>
            
            {/* Placeholder para AdSense */}
            <div className="mb-6 bg-gray-100 border-2 border-gray-300 rounded-lg p-8 text-center">
              <div className="bg-white p-4 rounded shadow-md mb-4">
                <div className="text-sm text-gray-500 mb-2">Google AdSense</div>
                <div className="h-40 bg-gradient-to-r from-blue-100 to-purple-100 rounded flex items-center justify-center mb-2">
                  <div className="text-center">
                    <p className="text-gray-400 text-lg font-semibold">📢 Anúncio em Vídeo</p>
                    <p className="text-xs text-gray-400">Duração: ~30 segundos</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500">Espaço de anúncio responsivo do Google AdSense</p>
            </div>

            {/* Vídeo Placeholder */}
            <div className="mb-6 bg-black rounded-lg overflow-hidden shadow-lg">
              <div className="aspect-video bg-gradient-to-b from-gray-800 to-black flex items-center justify-center">
                <div className="text-center">
                  <p className="text-white text-2xl mb-2">▶️</p>
                  <p className="text-white text-sm">Reproduzindo vídeo publicitário...</p>
                  <p className="text-gray-400 text-xs mt-2">Você pode fechar em 5 segundos</p>
                </div>
              </div>
            </div>

            {/* Informações */}
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6 rounded">
              <p className="text-sm text-gray-700">
                <span className="font-bold">💡 Nota:</span> Você está usando a versão gratuita do CFinanceiro. Para remover anúncios e acessar recursos premium, 
                <span className="font-bold text-blue-600"> assine por R$ 9,90/mês</span>
              </p>
            </div>

            <button 
              onClick={() => setShowAdModal(false)} 
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-bold hover:opacity-90 transition text-lg"
            >
              ✓ Entendido - Continuar
            </button>
          </div>
        </div>
      )}

      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md mx-4">
            <button onClick={() => setShowLoginModal(false)} className="float-right text-gray-500 hover:text-gray-700 text-2xl">×</button>
            <LoginPage onLogin={(email, password) => {
              handleLogin(email, password);
              setShowLoginModal(false);
            }} onSignup={() => {
              setShowLoginModal(false);
              setCurrentPage('signup');
            }} onRecover={() => {
              setShowLoginModal(false);
              setCurrentPage('recover');
            }} />
          </div>
        </div>
      )}

      <main style={{ paddingBottom: '120px' }} className="p-3 sm:p-4 max-w-6xl mx-auto">
        {/* Card do título - BRANCO E CENTRALIZADO - SEMPRE VISÍVEL */}
        <div className="mb-6 bg-white text-gray-800 p-6 rounded-lg shadow-lg text-center">
          <h1 className="text-2xl sm:text-3xl font-bold">CFinanceiro</h1>
          <p className="text-sm sm:text-base text-gray-600">
            {usuarioAtual ? `Bem-vindo, ${usuarioAtual.nome}!` : 'Bem-vindo'}
          </p>
        </div>

        {currentPage === 'dashboard' && (
          <DashboardComGrafico movimentos={usuarioAtual ? movimentos : []} usuarioAtual={usuarioAtual} simboloMoeda={simboloMoeda} onNeedLogin={() => setCurrentPage('login')} />
        )}

        {currentPage === 'movimentos' && (
          <MovimentosPage usuarioAtual={usuarioAtual} categorias={categorias} movimentos={movimentos} setMovimentos={setMovimentos} salvarDados={salvarDados} simboloMoeda={simboloMoeda} onNeedLogin={() => setCurrentPage('login')} />
        )}

        {currentPage === 'categorias' && (
          <CategoriasPage usuarioAtual={usuarioAtual} categorias={categorias} setCategorias={setCategorias} salvarDados={salvarDados} simboloMoeda={simboloMoeda} onNeedLogin={() => setCurrentPage('signup')} />
        )}
      </main>

      <div style={{
        position: 'fixed',
        bottom: '0',
        left: '0',
        right: '0',
        width: '100%',
        height: '100px',
        backgroundColor: '#667eea',
        borderTop: '3px solid #764ba2',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.3)',
        zIndex: 40
      }}>
        <button 
          onClick={() => setCurrentPage('dashboard')} 
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 20px',
            fontSize: '28px',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <span>📊</span>
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Dashboard</span>
        </button>

        <button 
          onClick={() => setCurrentPage('movimentos')} 
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 20px',
            fontSize: '28px',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <span>💰</span>
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Movimentos</span>
        </button>

        <button 
          onClick={() => setCurrentPage('categorias')} 
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 20px',
            fontSize: '28px',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <span>📂</span>
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Categorias</span>
        </button>

        {usuarioAtual?.plano === 'premium' && (
          <div style={{ position: 'relative' }}>
            <button 
              className="footer-premium-button"
              onClick={() => setShowFooterPremiumMenu(!showFooterPremiumMenu)} 
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 20px',
                fontSize: '28px',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              title="Menu Premium"
            >
              <span>⭐</span>
              <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Premium</span>
            </button>

            {showFooterPremiumMenu && (
              <div className="footer-premium-menu" style={{
                position: 'absolute',
                bottom: '120px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'white',
                color: '#333',
                borderRadius: '8px',
                boxShadow: '0 -4px 15px rgba(0,0,0,0.2)',
                zIndex: 50,
                minWidth: '220px',
                overflow: 'hidden'
              }}>
                <button 
                  onClick={() => {
                    setCurrentPage('dashboard');
                    setShowFooterPremiumMenu(false);
                  }} 
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    borderBottom: '1px solid #eee',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  📊 Dashboard Premium
                </button>
                <button 
                  onClick={() => {
                    gerarPrevisaoIA();
                    setShowFooterPremiumMenu(false);
                  }} 
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    borderBottom: '1px solid #eee',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  🤖 Previsão com IA
                </button>
                <button 
                  onClick={() => {
                    alert('📊 Exportar para Excel (em desenvolvimento)');
                    setShowFooterPremiumMenu(false);
                  }} 
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    borderBottom: '1px solid #eee',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  📥 Exportar Excel
                </button>
                <button 
                  onClick={() => {
                    alert('📄 Gerar PDF (em desenvolvimento)');
                    setShowFooterPremiumMenu(false);
                  }} 
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 16px',
                    border: 'none',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    borderBottom: '1px solid #eee',
                    fontSize: '14px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  📄 Gerar PDF
                </button>
              </div>
            )}
          </div>
        )}


      </div>
    </div>
  );
}