import React, { useState } from 'react';

export default function MovimentosPage({ usuarioAtual, categorias, movimentos, setMovimentos, salvarDados }) {
  const [showModal, setShowModal] = useState(false);
  const [tipo, setTipo] = useState('despesa');
  const [categoria, setCategoria] = useState(categorias[0]?.id || '');
  const [subcategoria, setSubcategoria] = useState('');
  const [valor, setValor] = useState('0,00');
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [descricao, setDescricao] = useState('');

  const categoriaSelecionada = categorias.find(c => c.id == categoria);

  const formatarValor = (valorStr) => {
    const apenasNumeros = valorStr.replace(/\D/g, '');
    if (apenasNumeros.length === 0) return '0,00';
    
    const inteiro = apenasNumeros.slice(0, -2) || '0';
    const decimais = apenasNumeros.slice(-2).padStart(2, '0');
    
    return inteiro + ',' + decimais;
  };

  const handleValorChange = (e) => {
    const valorInput = e.target.value;
    const apenasNumeros = valorInput.replace(/\D/g, '');
    if (apenasNumeros.length <= 10) {
      const formatado = formatarValor(valorInput);
      setValor(formatado);
    }
  };

  const converterParaNumero = (valorStr) => {
    return parseFloat(valorStr.replace(',', '.'));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSalvar();
    }
  };

  const handleSalvar = () => {
    if (!usuarioAtual) {
      alert('Voce precisa estar cadastrado para salvar');
      return;
    }

    if (!valor || valor === '0,00') {
      alert('Informe um valor valido');
      return;
    }

    if (!subcategoria) {
      alert('Selecione uma subcategoria');
      return;
    }

    const categoriaSel = categorias.find(c => c.id == categoria);
    if (!categoriaSel) {
      alert('Categoria invalida');
      return;
    }

    if (!categoriaSel.subcategorias.includes(subcategoria)) {
      alert('Subcategoria nao pertence a esta categoria');
      return;
    }

    const ehCategoriaReceita = ['Salario', 'Bonus', 'Venda', 'Freelance', 'Investimento', 'Presente', 'Rendimento', 'Comercio'].some(
      word => categoriaSel.nome.toLowerCase().includes(word.toLowerCase())
    );
    
    const ehCategoriaDespesa = ['Casa', 'Transporte', 'Alimentacao', 'Saude', 'Educacao', 'Diversao', 'Utilitarios', 'Lazer', 'Compras', 'Servicos'].some(
      word => categoriaSel.nome.toLowerCase().includes(word.toLowerCase())
    );

    if (tipo === 'receita' && ehCategoriaDespesa && !ehCategoriaReceita) {
      alert('Voce nao pode adicionar RECEITA em uma categoria de DESPESA!');
      return;
    }

    if (tipo === 'despesa' && ehCategoriaReceita && !ehCategoriaDespesa) {
      alert('Voce nao pode adicionar DESPESA em uma categoria de RECEITA!');
      return;
    }

    const valorNumerico = converterParaNumero(valor);

    const novoMovimento = {
      id: Date.now(),
      tipo,
      categoria: categoriaSelecionada?.nome,
      subcategoria,
      valor: valorNumerico,
      data,
      descricao
    };

    const novosMovimentos = [...movimentos, novoMovimento];
    setMovimentos(novosMovimentos);
    salvarDados(undefined, novosMovimentos);
    setShowModal(false);
    alert('Movimento ' + tipo + ' adicionado com sucesso!');
    setValor('0,00');
    setDescricao('');
    setTipo('despesa');
    setSubcategoria('');
    setData(new Date().toISOString().split('T')[0]);
  };

  const handleExcluir = (id) => {
    if (!usuarioAtual) {
      alert('Voce precisa estar cadastrado para excluir');
      return;
    }
    if (confirm('Deseja realmente excluir este movimento?')) {
      const filtrados = movimentos.filter(m => m.id !== id);
      setMovimentos(filtrados);
      salvarDados(undefined, filtrados);
      alert('Movimento excluido com sucesso!');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Movimentos</h2>
        <button 
          onClick={() => setShowModal(true)} 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
        >
          + Novo
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Novo Movimento</h3>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Tipo</label>
              <select 
                value={tipo} 
                onChange={(e) => {
                  setTipo(e.target.value);
                  setSubcategoria('');
                }} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="despesa">Despesa</option>
                <option value="receita">Receita</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Categoria</label>
              <select 
                value={categoria} 
                onChange={(e) => { setCategoria(e.target.value); setSubcategoria(''); }} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nome}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Subcategoria</label>
              <select 
                value={subcategoria} 
                onChange={(e) => setSubcategoria(e.target.value)} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">Selecione uma subcategoria</option>
                {categoriaSelecionada?.subcategorias.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-bold mb-2">Valor (R$)</label>
              <input 
                type="text"
                value={valor} 
                onChange={handleValorChange}
                onKeyPress={handleKeyPress}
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
                value={data} 
                onChange={(e) => setData(e.target.value)} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600" 
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">Descricao (opcional)</label>
              <textarea 
                value={descricao} 
                onChange={(e) => setDescricao(e.target.value)} 
                placeholder="Digite uma descricao..." 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600" 
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowModal(false)} 
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSalvar} 
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {movimentos.length === 0 ? (
          <div className="text-center py-8 text-gray-500 bg-white rounded-lg">
            <p className="text-lg">Nenhum movimento cadastrado</p>
            <p className="text-sm">Clique em Novo para adicionar um movimento</p>
          </div>
        ) : (
          movimentos.map(m => (
            <div key={m.id} className={'bg-white p-4 rounded-lg shadow-md border-l-4 ' + (m.tipo === 'receita' ? 'border-green-500' : 'border-red-500')}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold">{m.categoria} - {m.subcategoria}</p>
                  <p className="text-sm text-gray-600">{new Date(m.data).toLocaleDateString('pt-BR')}</p>
                </div>
                <p className={'font-bold text-lg ' + (m.tipo === 'receita' ? 'text-green-600' : 'text-red-600')}>
                  {m.tipo === 'receita' ? '+' : '-'} R$ {m.valor.toFixed(2).replace('.', ',')}
                </p>
              </div>
              {m.descricao && <p className="text-sm text-gray-500 mb-2">{m.descricao}</p>}
              <button 
                onClick={() => handleExcluir(m.id)} 
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}