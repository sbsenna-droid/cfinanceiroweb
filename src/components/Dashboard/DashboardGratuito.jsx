import React from 'react';

export default function DashboardGratuito({ movimentos, simboloMoeda = 'R$', onNeedLogin }) {
  const totalReceita = movimentos.filter(m => m.tipo === 'receita').reduce((a, m) => a + m.valor, 0);
  const totalDespesa = movimentos.filter(m => m.tipo === 'despesa').reduce((a, m) => a + m.valor, 0);
  const saldo = totalReceita - totalDespesa;

  const categoriasGastos = {};
  movimentos.forEach(m => {
    if (!categoriasGastos[m.categoria]) {
      categoriasGastos[m.categoria] = 0;
    }
    categoriasGastos[m.categoria] += m.valor;
  });

  const totalMovimentos = movimentos.length;
  const movimentosMês = movimentos.filter(m => {
    const dataMov = new Date(m.data);
    const agora = new Date();
    return dataMov.getMonth() === agora.getMonth() && dataMov.getFullYear() === agora.getFullYear();
  }).length;

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">📊 Dashboard</h2>
      
      {/* Cards Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-green-500 hover:shadow-lg transition">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Receitas</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">{simboloMoeda}{totalReceita > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>
        
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-red-500 hover:shadow-lg transition">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Despesas</p>
          <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-2">{simboloMoeda}{totalDespesa > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>
        
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-blue-500 hover:shadow-lg transition">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Saldo</p>
          <p className={`text-2xl sm:text-3xl font-bold mt-2 ${saldo >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {simboloMoeda}{saldo > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}
          </p>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="bg-gradient-to-br from-purple-100 to-purple-50 p-4 rounded-lg shadow-md">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total de Movimentos</p>
          <p className="text-2xl sm:text-3xl font-bold text-purple-600 mt-2">{totalMovimentos}</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-4 rounded-lg shadow-md">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Movimentos este Mês</p>
          <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2">{movimentosMês}</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-100 to-green-50 p-4 rounded-lg shadow-md">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Taxa de Poupança</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">
            {totalReceita > 0 ? ((saldo / totalReceita) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      {/* Top Categorias */}
      {Object.keys(categoriasGastos).length > 0 && (
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-bold mb-4">💸 Gastos por Categoria</h3>
          <div className="space-y-2 sm:space-y-3">
            {Object.entries(categoriasGastos)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([categoria, total], idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded text-sm sm:text-base">
                  <span className="font-semibold truncate">{categoria}</span>
                  <span className="text-lg font-bold text-red-600 ml-2">{simboloMoeda} {total.toFixed(2).replace('.', ',')}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Dica Premium */}
      <div className="bg-gradient-to-r from-yellow-100 to-yellow-50 p-4 rounded-lg border-l-4 border-yellow-500">
        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
          <span className="font-bold block sm:inline">💡 Dica: </span>
          Assine nosso plano <span className="font-bold text-yellow-600">Premium</span> para acessar gráficos avançados, análise com IA e exportar seus dados!
        </p>
      </div>
    </div>
  );
}