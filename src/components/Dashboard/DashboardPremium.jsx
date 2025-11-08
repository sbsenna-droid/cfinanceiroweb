import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Zap } from 'lucide-react';

export default function DashboardPremium({ movimentos, simboloMoeda = 'R$', gerarPrevisaoIA, iaPrevisao, loadingIA, onNeedLogin }) {
  // Evolução mensal
  const evolutionData = [
    { mes: 'Jan', receita: 0, despesa: 0 },
    { mes: 'Fev', receita: 0, despesa: 0 },
    { mes: 'Mar', receita: 0, despesa: 0 },
    { mes: 'Abr', receita: 0, despesa: 0 }
  ];

  // Últimos 7 dias
  const ultimosSete = Array.from({ length: 7 }).map((_, i) => {
    const data = new Date();
    data.setDate(data.getDate() - (6 - i));
    const dataStr = data.toISOString().split('T')[0];
    const receitaDia = movimentos.filter(m => m.data === dataStr && m.tipo === 'receita').reduce((a, m) => a + m.valor, 0);
    const despesaDia = movimentos.filter(m => m.data === dataStr && m.tipo === 'despesa').reduce((a, m) => a + m.valor, 0);
    return {
      dia: data.toLocaleDateString('pt-BR', { weekday: 'short' }),
      receita: receitaDia,
      despesa: despesaDia
    };
  });

  // Top 5 categorias
  const categoriasGastos = {};
  movimentos.forEach(m => {
    if (!categoriasGastos[m.categoria]) {
      categoriasGastos[m.categoria] = { receita: 0, despesa: 0 };
    }
    if (m.tipo === 'receita') {
      categoriasGastos[m.categoria].receita += m.valor;
    } else {
      categoriasGastos[m.categoria].despesa += m.valor;
    }
  });

  const top5 = Object.entries(categoriasGastos)
    .map(([nome, dados]) => ({ nome, total: dados.despesa + dados.receita }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const totalReceita = movimentos.filter(m => m.tipo === 'receita').reduce((a, m) => a + m.valor, 0);
  const totalDespesa = movimentos.filter(m => m.tipo === 'despesa').reduce((a, m) => a + m.valor, 0);
  const saldo = totalReceita - totalDespesa;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">📊 Dashboard Premium</h2>
        <div className="text-right">
          <p className="text-sm text-gray-600">Saldo Total</p>
          <p className={`text-2xl font-bold ${saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {simboloMoeda}{saldo > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}
          </p>
        </div>
      </div>

      {/* Evolução Mensal */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-bold mb-4">📈 Evolução Mensal</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={evolutionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip formatter={(value) => `{simboloMoeda} ${value.toFixed(2).replace('.', ',')}`} />
            <Legend />
            <Line type="monotone" dataKey="receita" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
            <Line type="monotone" dataKey="despesa" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Receitas vs Despesas (7 dias) */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-bold mb-4">💳 Receitas vs Despesas (7 dias)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={ultimosSete}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dia" />
            <YAxis />
            <Tooltip formatter={(value) => `{simboloMoeda} ${value.toFixed(2).replace('.', ',')}`} />
            <Legend />
            <Bar dataKey="receita" fill="#10b981" name="Receita" />
            <Bar dataKey="despesa" fill="#ef4444" name="Despesa" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 5 Categorias */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-bold mb-4">🏆 Top 5 Categorias</h3>
        {top5.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhum movimento registrado</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={top5}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nome" />
              <YAxis />
              <Tooltip formatter={(value) => `{simboloMoeda} ${value.toFixed(2).replace('.', ',')}`} />
              <Bar dataKey="total" fill="#667eea" name="Total" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Previsão com IA */}
      <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg shadow-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="text-purple-600" />
          <h3 className="text-lg font-bold">🤖 Previsão com IA</h3>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          Clique no botão abaixo para gerar uma análise inteligente baseada nos seus movimentos financeiros.
        </p>
        
        <button 
          onClick={gerarPrevisaoIA}
          disabled={loadingIA}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold hover:opacity-90 disabled:opacity-50 transition"
        >
          {loadingIA ? '⏳ Gerando análise...' : '✨ Gerar Previsão com IA'}
        </button>

        {iaPrevisao && (
          <div className="mt-4 bg-white rounded p-4 border-l-4 border-purple-600">
            <p className="text-sm text-gray-800 leading-relaxed">{iaPrevisao}</p>
          </div>
        )}
      </div>

      {/* Resumo Financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
          <p className="text-sm text-gray-600">Total Receitas</p>
          <p className="text-2xl font-bold text-green-600">{simboloMoeda}{totalReceita > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500">
          <p className="text-sm text-gray-600">Total Despesas</p>
          <p className="text-2xl font-bold text-red-600">{simboloMoeda}{totalDespesa > 0 ? `${simboloMoeda} ${totalReceita.toFixed(2).replace('.', ',')}` : '-'}</p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Taxa de Poupança</p>
          <p className="text-2xl font-bold text-blue-600">
            {totalReceita > 0 ? ((saldo / totalReceita) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>
    </div>
  );
}