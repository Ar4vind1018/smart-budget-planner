import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Calendar, Download, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import Layout from '../components/Layout';

// Register Chart.js components once
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function BudgetReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });
  const navigate = useNavigate();

  const fetchReport = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/reports/budget?month=${date.month}&year=${date.year}`);
      setReport(data.report);
    } catch (err) {
      console.error('Error fetching report:', err);
      // Handle error (e.g., show toast)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [date]);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDate(prev => ({ ...prev, [name]: parseInt(value) }));
  };

  const exportToPDF = async () => {
    try {
      const response = await api.get(`/reports/export/pdf?type=budget&month=${date.month}&year=${date.year}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `budget-report-${date.month}-${date.year}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error exporting PDF:', err);
    }
  };

  if (loading && !report) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
        </div>
      </Layout>
    );
  }

  const expenseData = {
    labels: report?.categories.map(cat => cat.name) || [],
    datasets: [{
      data: report?.categories.map(cat => cat.amount) || [],
      backgroundColor: [
        '#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6',
        '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#F43F5E'
      ].slice(0, report?.categories.length || 0),
      borderWidth: 1,
    }]
  };

  const monthlyData = {
    labels: ['Income', 'Expenses', 'Savings'],
    datasets: [{
      label: 'Amount',
      data: [report?.income || 0, report?.totalExpenses || 0, report?.savings || 0],
      backgroundColor: ['#10B981', '#EF4444', '#3B82F6'],
      borderWidth: 1,
    }]
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            <ArrowLeft className="w-5 h-5 mr-1" /> Back
          </button>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="text-teal-600 dark:text-teal-400" />
              <select
                name="month"
                value={date.month}
                onChange={handleDateChange}
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-3 py-1 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
              <select
                name="year"
                value={date.year}
                onChange={handleDateChange}
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-3 py-1 text-sm"
              >
                {Array.from({ length: 5 }, (_, i) => {
                  const year = new Date().getFullYear() - 2 + i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
            </div>
            
            <button
              onClick={exportToPDF}
              className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </button>
          </div>
        </div>

        {report ? (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Income</h3>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
                  ₹{report.income?.toLocaleString('en-IN') || '0'}
                </p>
              </div>
              
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow">
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Expenses</h3>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  ₹{report.totalExpenses?.toLocaleString('en-IN') || '0'}
                </p>
              </div>
              
              <div className={`bg-white dark:bg-slate-800 p-6 rounded-xl shadow ${
                report.savings >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'
              }`}>
                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                  {report.savings >= 0 ? 'Savings' : 'Deficit'}
                </h3>
                <p className="text-2xl font-bold">
                  {report.savings >= 0 ? '₹' : '-₹'}{Math.abs(report.savings)?.toLocaleString('en-IN') || '0'}
                  <span className="text-sm ml-2">({report.savingsRate?.toFixed(1)}%)</span>
                </p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow">
                <h3 className="text-lg font-semibold mb-4">Expense Distribution</h3>
                <div className="h-80">
                  <Pie 
                    data={expenseData}
                    options={{
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'right',
                        },
                        tooltip: {
                          callbacks: {
                            label: (context) => {
                              const label = context.label || '';
                              const value = context.raw || 0;
                              const total = context.dataset.data.reduce((a, b) => a + b, 0);
                              const percentage = Math.round((value / total) * 100);
                              return `${label}: ₹${value.toLocaleString()} (${percentage}%)`;
                            }
                          }
                        }
                      }
                    }}
                  />
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow">
                <h3 className="text-lg font-semibold mb-4">Monthly Overview</h3>
                <div className="h-80">
                  <Bar 
                    data={monthlyData}
                    options={{
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: (value) => `₹${value.toLocaleString()}`
                          }
                        }
                      },
                      plugins: {
                        tooltip: {
                          callbacks: {
                            label: (context) => {
                              const label = context.dataset.label || '';
                              const value = context.raw || 0;
                              return `${label}: ₹${value.toLocaleString()}`;
                            }
                          }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Top Categories */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow">
              <h3 className="text-lg font-semibold mb-4">Top Spending Categories</h3>
              <div className="space-y-4">
                {report.topCategories?.map((cat, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{cat.category}</span>
                      <span>₹{cat.amount.toLocaleString()} ({cat.percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                      <div 
                        className="bg-teal-500 h-2 rounded-full" 
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">No data available for the selected period</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
