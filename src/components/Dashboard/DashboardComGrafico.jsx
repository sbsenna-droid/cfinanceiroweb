import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function DashboardComGrafico({ movimentos, usuarioAtual, simboloMoeda = 'R$', onNeedLogin }) {
  const totalReceita = movimentos.filter(m => m.tipo === 'receita').reduce((a, m) => a + m.valor, 0);
  const totalDespesa = movimentos.filter(m => m.tipo === 'despesa').reduce((a, m) => a + m.valor, 0);
  const saldo = totalReceita - totalDespesa;

  // Dados para o gráfico de pizza - Receitas vs Despesas
  const dados = [
    { name: 'Receitas', value: totalReceita },
    { name: 'Despesas', value: totalDespesa }
  ];

  // Dados por categoria
  const categoriasGastos = {};
  movimentos.forEach(m => {
    if (!categoriasGastos[m.categoria]) {
      categoriasGastos[m.categoria] = 0;
    }
    categoriasGastos[m.categoria] += m.valor;
  });

  const dadosCategoria = Object.entries(categoriasGastos).map(([categoria, total]) => ({
    name: categoria,
    value: total
  }));

  const COLORS = ['#10b981', '#ef4444'];
  const COLORS_CATEGORIA = ['#667eea', '#764ba2', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#14b8a6', '#f97316'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-6">📊 Dashboard</h2>

      {/* Cards Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Receitas</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">{simboloMoeda}{totalReceita > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Total Despesas</p>
          <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-2">{simboloMoeda}{totalDespesa > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-gray-600 text-xs sm:text-sm font-medium">Saldo</p>
          <p className={`text-2xl sm:text-3xl font-bold mt-2 ${saldo >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {simboloMoeda}{saldo > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}
          </p>
        </div>
      </div>

      {/* Gráfico de Pizza - Receitas vs Despesas */}
      {totalReceita > 0 || totalDespesa > 0 ? (
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold mb-4">Receitas vs Despesas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dados}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: {simboloMoeda} ${value.toFixed(2).replace('.', ',')}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {dados.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `{simboloMoeda} ${value.toFixed(2).replace('.', ',')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <p className="text-gray-500 text-lg">Nenhum movimento registrado</p>
          <p className="text-gray-400 text-sm mt-2">Adicione movimentos para ver o gráfico</p>
        </div>
      )}

      {/* Gráfico de Pizza - Gastos por Categoria */}
      {dadosCategoria.length > 0 && (
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold mb-4">Gastos por Categoria</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dadosCategoria}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: {simboloMoeda} ${value.toFixed(2).replace('.', ',')}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {dadosCategoria.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_CATEGORIA[index % COLORS_CATEGORIA.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `{simboloMoeda} ${value.toFixed(2).replace('.', ',')}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Resumo */}
      {usuarioAtual && (
        <div className="bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-lg border-l-4 border-purple-600">
          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
            <span className="font-bold block sm:inline">💡 Dica: </span>
            {usuarioAtual?.plano === 'gratuito' ? 'Assine nosso plano Premium para acessar gráficos avançados e análise com IA!' : 'Você está usando o plano Premium!'}
          </p>
        </div>
      )}
    </div>
  );
}