import React, { useState } from 'react';

export default function CategoriasPage({ usuarioAtual, categorias, setCategorias, salvarDados, onNeedLogin }) {
  const [showModalCat, setShowModalCat] = useState(false);
  const [showModalSubCat, setShowModalSubCat] = useState(false);
  const [showModalMovimento, setShowModalMovimento] = useState(false);
  const [nomeCat, setNomeCat] = useState('');
  const [subcatAdicionar, setSubcatAdicionar] = useState('');
  const [selectedCat, setSelectedCat] = useState(null);
  const [nomeSubCat, setNomeSubCat] = useState('');
  const [selectedSubcatForMovimento, setSelectedSubcatForMovimento] = useState(null);
  const [movimentoData, setMovimentoData] = useState({
    valor: '0,00',
    data: new Date().toISOString().split('T')[0],
    tipo: 'despesa',
    descricao: ''
  });

  // 🆕 Verificar se está em modo somente leitura (sem usuário)
  const modoLeitura = !usuarioAtual;

  const formatarValor = (valorStr) => {
    const apenasNumeros = valorStr.replace(/\D/g, '');
    if (apenasNumeros.length === 0) return '0,00';
    
    const inteiro = apenasNumeros.slice(0, -2) || '0';
    const decimais = apenasNumeros.slice(-2).padStart(2, '0');
    
    return inteiro + ',' + decimais;
  };

  const converterParaNumero = (valorStr) => {
    return parseFloat(valorStr.replace(',', '.'));
  };

  const handleKeyPress = (e, callback) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      callback();
    }
  };

  const handleAdicionarCategoria = () => {
    if (!usuarioAtual) {
      alert('❌ Você precisa estar cadastrado para adicionar categorias');
      onNeedLogin && onNeedLogin();
      return;
    }

    if (!nomeCat.trim()) {
      alert('Digite o nome da categoria');
      return;
    }

    if (categorias.find(c => c.nome.toLowerCase() === nomeCat.toLowerCase())) {
      alert('Esta categoria ja existe!');
      return;
    }

    const novasCategorias = [...categorias, {
      id: Date.now(),
      nome: nomeCat,
      subcategorias: subcatAdicionar ? [subcatAdicionar] : []
    }];

    setCategorias(novasCategorias);
    salvarDados(novasCategorias);
    setShowModalCat(false);
    setNomeCat('');
    setSubcatAdicionar('');
    alert('Categoria adicionada com sucesso!');
  };

  const handleAdicionarSubcategoria = () => {
    if (!usuarioAtual) {
      alert('❌ Você precisa estar cadastrado para adicionar subcategorias');
      onNeedLogin && onNeedLogin();
      return;
    }

    if (!nomeSubCat.trim()) {
      alert('Digite o nome da subcategoria');
      return;
    }

    const categoriaSelecionada = categorias.find(c => c.id === selectedCat);
    
    if (categoriaSelecionada.subcategorias.find(sub => sub.toLowerCase() === nomeSubCat.toLowerCase())) {
      alert('Esta subcategoria já existe nesta categoria!');
      return;
    }

    const novasCategorias = categorias.map(cat => 
      cat.id === selectedCat 
        ? { ...cat, subcategorias: [...cat.subcategorias, nomeSubCat] }
        : cat
    );

    setCategorias(novasCategorias);
    salvarDados(novasCategorias);
    setShowModalSubCat(false);
    setNomeSubCat('');
    alert('Subcategoria adicionada com sucesso!');
  };

  const handleExcluirSubcategoria = (catId, subIdx) => {
    if (!usuarioAtual) {
      alert('❌ Você precisa estar cadastrado para excluir subcategorias');
      onNeedLogin && onNeedLogin();
      return;
    }

    if (confirm('Deseja realmente excluir esta subcategoria?')) {
      const novasCategorias = categorias.map(cat =>
        cat.id === catId
          ? { ...cat, subcategorias: cat.subcategorias.filter((_, idx) => idx !== subIdx) }
          : cat
      );

      setCategorias(novasCategorias);
      salvarDados(novasCategorias);
      alert('Subcategoria excluida com sucesso!');
    }
  };

  const abrirMovimentoParaSubcategoria = (catNome, subNome) => {
    if (!usuarioAtual) {
      alert('❌ Você precisa estar cadastrado para adicionar movimentos');
      onNeedLogin && onNeedLogin();
      return;
    }

    setSelectedSubcatForMovimento({ categoria: catNome, subcategoria: subNome });
    setMovimentoData({
      valor: '0,00',
      data: new Date().toISOString().split('T')[0],
      tipo: 'despesa',
      descricao: ''
    });
    setShowModalMovimento(true);
  };

  const handleValorChange = (e) => {
    const valorInput = e.target.value;
    const apenasNumeros = valorInput.replace(/\D/g, '');
    if (apenasNumeros.length <= 10) {
      const formatado = formatarValor(valorInput);
      setMovimentoData({...movimentoData, valor: formatado});
    }
  };

  const salvarMovimento = () => {
    if (!usuarioAtual) {
      alert('❌ Você precisa estar cadastrado para salvar movimentos');
      onNeedLogin && onNeedLogin();
      return;
    }

    const categoriaSelecionada = categorias.find(c => c.nome === selectedSubcatForMovimento.categoria);
    if (!categoriaSelecionada) {
      alert('Categoria invalida');
      return;
    }

    if (!categoriaSelecionada.subcategorias.includes(selectedSubcatForMovimento.subcategoria)) {
      alert('Subcategoria nao pertence a esta categoria');
      return;
    }

    if (!movimentoData.valor || movimentoData.valor === '0,00') {
      alert('Informe um valor valido');
      return;
    }

    const ehCategoriaReceita = ['salário', 'salario', 'bonus', 'venda', 'freelance', 'investimento', 'presente', 'rendimento', 'comercio'].some(
      word => categoriaSelecionada.nome.toLowerCase().includes(word)
    );
    
    const ehCategoriaDespesa = ['casa', 'transporte', 'alimentacao', 'alimentação', 'saude', 'saúde', 'educacao', 'educação', 'diversao', 'diversão', 'utilitarios', 'utilitários', 'lazer', 'compras', 'servicos', 'serviços'].some(
      word => categoriaSelecionada.nome.toLowerCase().includes(word)
    );

    if (movimentoData.tipo === 'receita' && ehCategoriaDespesa) {
      alert('❌ Você não pode adicionar RECEITA em uma categoria de DESPESA!');
      return;
    }

    if (movimentoData.tipo === 'despesa' && ehCategoriaReceita) {
      alert('❌ Você não pode adicionar DESPESA em uma categoria de RECEITA!');
      return;
    }

    alert('Movimento ' + movimentoData.tipo + ' adicionado!');
    
    setShowModalMovimento(false);
    setMovimentoData({
      valor: '0,00',
      data: new Date().toISOString().split('T')[0],
      tipo: 'despesa',
      descricao: ''
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">📂 Categorias</h2>

      {/* Aviso quando em modo leitura */}
      {modoLeitura && (
        <div className="mb-6 p-4 bg-blue-100 border-l-4 border-blue-600 rounded">
          <p className="text-blue-700 font-semibold">
            ℹ️ Você está vendo as categorias globais. Faça login para gerenciar suas categorias pessoais!
          </p>
        </div>
      )}

      {/* Botões sempre habilitados */}
      <div className="mb-6 space-y-3">
        <button 
          onClick={() => setShowModalCat(true)}
          className="w-full px-4 py-3 rounded-lg font-bold transition bg-blue-600 text-white hover:bg-blue-700"
        >
          + Adicionar Categoria
        </button>

        <button 
          onClick={() => {
            if (categorias.length === 0) {
              alert('Adicione uma categoria primeiro');
              return;
            }
            setSelectedCat(categorias[0].id);
            setShowModalSubCat(true);
          }}
          className="w-full px-4 py-3 rounded-lg font-bold transition bg-green-600 text-white hover:bg-green-700"
        >
          + Adicionar Subcategoria
        </button>
      </div>

      {showModalCat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Adicionar Categoria</h3>
            <input 
              type="text" 
              value={nomeCat} 
              onChange={(e) => setNomeCat(e.target.value)} 
              onKeyPress={(e) => handleKeyPress(e, handleAdicionarCategoria)}
              placeholder="Ex: Casa, Trabalho, Saude..." 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-600" 
            />
            <input 
              type="text" 
              value={subcatAdicionar} 
              onChange={(e) => setSubcatAdicionar(e.target.value)} 
              onKeyPress={(e) => handleKeyPress(e, handleAdicionarCategoria)}
              placeholder="Subcategoria (opcional)" 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-600" 
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setShowModalCat(false)} 
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button 
                onClick={handleAdicionarCategoria} 
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {showModalSubCat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Adicionar Subcategoria</h3>
            <select 
              value={selectedCat || ''} 
              onChange={(e) => setSelectedCat(parseInt(e.target.value))} 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {categorias.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nome}</option>
              ))}
            </select>
            <input 
              type="text" 
              value={nomeSubCat} 
              onChange={(e) => setNomeSubCat(e.target.value)} 
              onKeyPress={(e) => handleKeyPress(e, handleAdicionarSubcategoria)}
              placeholder="Nome da subcategoria" 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-600" 
            />
            <div className="flex gap-3">
              <button 
                onClick={() => setShowModalSubCat(false)} 
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button 
                onClick={handleAdicionarSubcategoria} 
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {showModalMovimento && selectedSubcatForMovimento && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Novo Movimento</h3>

            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600"><strong>Categoria:</strong> {selectedSubcatForMovimento.categoria}</p>
              <p className="text-sm text-gray-600"><strong>Subcategoria:</strong> {selectedSubcatForMovimento.subcategoria}</p>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Tipo</label>
              <select 
                value={movimentoData.tipo} 
                onChange={(e) => setMovimentoData({...movimentoData, tipo: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="despesa">Despesa</option>
                <option value="receita">Receita</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Valor (R$)</label>
              <input 
                type="text"
                value={movimentoData.valor} 
                onChange={handleValorChange}
                onKeyPress={(e) => handleKeyPress(e, salvarMovimento)}
                placeholder="0,00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-right font-mono text-lg" 
                inputMode="decimal"
              />
              <p className="text-xs text-gray-500 mt-1">Formato: 0,00 - Pressione Enter para salvar</p>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Data</label>
              <input 
                type="date" 
                value={movimentoData.data} 
                onChange={(e) => setMovimentoData({...movimentoData, data: e.target.value})} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600" 
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">Descricao (opcional)</label>
              <textarea 
                value={movimentoData.descricao} 
                onChange={(e) => setMovimentoData({...movimentoData, descricao: e.target.value})} 
                placeholder="Digite uma descricao..." 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600" 
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowModalMovimento(false)} 
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button 
                onClick={salvarMovimento} 
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {categorias.length === 0 ? (
          <div className="text-center py-8 text-gray-500 bg-white rounded-lg">
            <p className="text-lg">Nenhuma categoria cadastrada</p>
            <p className="text-sm">Clique em Adicionar Categoria para comecar</p>
          </div>
        ) : (
          <>
            {categorias.filter(c => {
              const ehDespesa = ['casa', 'transporte', 'alimentacao', 'alimentação', 'saude', 'saúde', 'educacao', 'educação', 'diversao', 'diversão', 'utilitarios', 'utilitários', 'lazer', 'compras', 'servicos', 'serviços'].some(
                word => c.nome.toLowerCase().includes(word)
              );
              return ehDespesa;
            }).length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-red-600 mb-4">Despesas</h3>
                <div className="space-y-4">
                  {categorias.filter(c => {
                    const ehDespesa = ['casa', 'transporte', 'alimentacao', 'alimentação', 'saude', 'saúde', 'educacao', 'educação', 'diversao', 'diversão', 'utilitarios', 'utilitários', 'lazer', 'compras', 'servicos', 'serviços'].some(
                      word => c.nome.toLowerCase().includes(word)
                    );
                    return ehDespesa;
                  }).map(cat => (
                    <div key={cat.id} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-300">
                      <p className="font-bold text-lg mb-3">{cat.nome}</p>
                      {cat.subcategorias.length === 0 ? (
                        <p className="text-sm text-gray-500">Nenhuma subcategoria adicionada</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {cat.subcategorias.map((sub, idx) => (
                            <div key={idx} className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                              <button
                                onClick={() => abrirMovimentoParaSubcategoria(cat.nome, sub)}
                                className="cursor-pointer hover:font-bold transition"
                                title="Clique para adicionar movimento"
                              >
                                {sub}
                              </button>
                              <button 
                                onClick={() => handleExcluirSubcategoria(cat.id, idx)}
                                className="font-bold text-red-900 hover:text-red-600"
                                title="Excluir subcategoria"
                              >
                                X
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {categorias.filter(c => {
              const ehReceita = ['salário', 'salario', 'bonus', 'venda', 'freelance', 'investimento', 'presente', 'rendimento', 'comercio'].some(
                word => c.nome.toLowerCase().includes(word)
              );
              return ehReceita;
            }).length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-green-600 mb-4">Receitas</h3>
                <div className="space-y-4">
                  {categorias.filter(c => {
                    const ehReceita = ['salário', 'salario', 'bonus', 'venda', 'freelance', 'investimento', 'presente', 'rendimento', 'comercio'].some(
                      word => c.nome.toLowerCase().includes(word)
                    );
                    return ehReceita;
                  }).map(cat => (
                    <div key={cat.id} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-300">
                      <p className="font-bold text-lg mb-3">{cat.nome}</p>
                      {cat.subcategorias.length === 0 ? (
                        <p className="text-sm text-gray-500">Nenhuma subcategoria adicionada</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {cat.subcategorias.map((sub, idx) => (
                            <div key={idx} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                              <button
                                onClick={() => abrirMovimentoParaSubcategoria(cat.nome, sub)}
                                className="cursor-pointer hover:font-bold transition"
                                title="Clique para adicionar movimento"
                              >
                                {sub}
                              </button>
                              <button 
                                onClick={() => handleExcluirSubcategoria(cat.id, idx)}
                                className="font-bold text-green-900 hover:text-green-600"
                                title="Excluir subcategoria"
                              >
                                X
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}