import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout'; // Assuming Layout is in the same directory or accessible via path
import api from '../services/api'; // Assuming your API service path is correct
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';

// Custom StatCard component with enhanced styling
const StatCard = ({ title, value, type }) => (
    // Conditional text color based on type
    <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800 transition duration-300 hover:shadow-lg">
        <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</div>
        <div className={`text-3xl mt-1 font-extrabold ${
            type === 'income' ? 'text-green-600' : 
            type === 'expense' ? 'text-red-600' : 


            'text-teal-600 dark:text-teal-400'
        }`}>
            {value}
        </div>
    </div>
);

const Dashboard = () => {
    const [categoryData, setCategoryData] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [savingGoals, setSavingGoals] = useState([]);
    const [upcoming, setUpcoming] = useState([]);
    const [upLoading, setUpLoading] = useState(false);
    const [upError, setUpError] = useState('');
    const [totals, setTotals] = useState({ income: 0, expense: 0 });
    const [overdueBills, setOverdueBills] = useState([]);
    const [overdueError, setOverdueError] = useState('');

    // --- Data Fetching Logic (Retained from your code) ---
    useEffect(() => {
        (async () => {
            try {
                const [catRes, trendRes, dashRes] = await Promise.all([
                    api.get('/analytics/category-spending'),
                    api.get('/analytics/monthly-trend'),
                    api.get('/dashboard'),
                ]);
                setCategoryData((catRes.data.data || []).map(r => ({ name: r._id, value: r.total })));
                setTrendData(trendRes.data.data || []);
                const d = dashRes.data || {};
                setTotals(d.totals || { income: 0, expense: 0 });
                setAlerts(d.alerts || []);
                setSavingGoals(d.savingGoals || []);
            } catch (err) {
                console.error("Dashboard primary data fetch failed:", err);
            }
        })();
    }, []);

    const fetchUpcoming = async () => {
        // ... (Existing fetchUpcoming logic) ...
        try {
            setUpError('');
            setUpLoading(true);
            const res = await api.get('/bills/upcoming');
            const arr = (res.data.bills || res.data || []).slice();
            arr.sort((a,b)=> new Date(a.dueDate) - new Date(b.dueDate));
            setUpcoming(arr);
        } catch (err) {
            try {
                const r2 = await api.get('/bills');
                const today = new Date();
                const arr2 = (r2.data.bills || []).filter(b => String(b.status||'').toLowerCase() !== 'paid' && new Date(b.dueDate) >= new Date(today.toDateString()));
                arr2.sort((a,b)=> new Date(a.dueDate) - new Date(b.dueDate));
                setUpcoming(arr2);
            } catch (e2) {
                setUpError('Failed to load upcoming bills');
            }
        } finally {
            setUpLoading(false);
        }
    };

    const fetchOverdue = async () => {
        try {
            setOverdueError('');
            const res = await api.get('/bills');
            const today = new Date(new Date().toDateString());
            const list = (res.data.bills || []).filter(b => String(b.status||'').toLowerCase() !== 'paid' && new Date(b.dueDate) < today);
            // Normalize fields to match UI expectations
            const normalized = list.map(b => ({
                _id: b._id || b.id,
                title: b.title || b.billName,
                amount: b.amount,
                dueDate: b.dueDate,
            }));
            // sort oldest first
            normalized.sort((a,b)=> new Date(a.dueDate) - new Date(b.dueDate));
            setOverdueBills(normalized);
        } catch (err) {
            setOverdueError('Failed to load overdue bills');
        }
    };

    useEffect(() => {
        fetchUpcoming();
        fetchOverdue();
        const onChanged = () => fetchUpcoming();
        const onChangedOverdue = () => fetchOverdue();
        window.addEventListener('bills:changed', onChanged);
        window.addEventListener('bills:changed', onChangedOverdue);
        return () => {
            window.removeEventListener('bills:changed', onChanged);
            window.removeEventListener('bills:changed', onChangedOverdue);
        };
    }, []);
    // --- End Data Fetching Logic ---

    const balance = (totals.income || 0) - (totals.expense || 0);
    const filteredAlerts = (alerts || []).filter(a => {
        if (!a) return false;
        const msg = typeof a.message === 'string' ? a.message.trim() : '';
        if (!msg) return false;
        return !/undefined/i.test(msg);
    });

    return (
        <Layout>
            <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Financial Dashboard</h1>
            
            {/* 1. METRIC CARDS: 3-column split for Income, Expense, Balance */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Income" value={`₹${Number(totals.income||0).toFixed(2)}`} type="income" />
                <StatCard title="Total Expenses" value={`₹${Number(totals.expense||0).toFixed(2)}`} type="expense" />
                <StatCard title="Net Balance" value={`₹${Number(balance).toFixed(2)}`} type="balance" />
            </div>

            {/* 2. CHARTS SECTION: 2-column split for charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                
                {/* Spending by Category (Pie Chart) */}
                <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Spending by Category</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={categoryData} 
                                    dataKey="value" 
                                    nameKey="name" 
                                    outerRadius={100} 
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                >
                                    {categoryData.map((entry, i) => (
                                        <Cell key={`cell-${i}`} fill={["#0d9488","#065f46","#f97316","#f43f5e","#06b6d4","#a855f7"][i % 6]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value, name) => [`₹${Number(value).toFixed(2)}`, name]}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Trend (Bar Chart) */}
                <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Monthly Cash Flow Trend</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData}>
                                <XAxis dataKey={(d)=>`${d.month}/${d.year}`} stroke="#94a3b8"/>
                                <YAxis stroke="#94a3b8"/>
                                <Tooltip formatter={(value) => `₹${Number(value).toFixed(2)}`}/>
                                <Legend />
                                <Bar dataKey="expense" fill="#ef4444" name="Expense" />
                                <Bar dataKey="income" fill="#10b981" name="Income" />

                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 3. INFORMATION PANELS: 3-column split for Goals, Alerts, Upcoming */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Top Saving Goals (Left Panel) */}
                <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Top Saving Goals 🎯</h2>
                    <ul className="space-y-4">
                        {savingGoals.map((g) => {
                            const progress = Math.min(100, Math.round((Number(g.currentAmount || 0) / Number(g.targetAmount || 1)) * 100));
                            const dateStr = (g.targetDate || '').toString().slice(0,10);
                            return (
                                <li key={g._id} className="text-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                                            {g.goalName} {g.status === 'completed' && <span title="Completed" className="ml-1 text-green-500">🎉</span>}
                                        </div>
                                        <div className="text-xs text-slate-500">by {dateStr || '-'}</div>
                                    </div>
                                    <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                        <div className={`bg-teal-600 h-2.5 rounded-full`} style={{ width: `${progress}%` }} />
                                    </div>
                                    <div className="mt-1 text-xs text-slate-500 font-mono">₹{Number(g.currentAmount||0).toLocaleString()} / ₹{Number(g.targetAmount||0).toLocaleString()} • {progress}%</div>
                                </li>
                            );
                        })}
                        {savingGoals.length === 0 && (
                            <div className="text-sm text-center py-4 text-slate-500">
                                <p>No active goals. Start saving today!</p>
                            </div>
                        )}
                    </ul>
                </div>

                {/* Alerts (Middle Panel) */}
                <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-xl font-semibold mb-4 text-amber-600 dark:text-amber-400">Smart Alerts 💡</h2>
                    {overdueError && (
                        <div className="mb-3 text-sm text-red-600">{overdueError}</div>
                    )}
                    {overdueBills.length > 0 && (
                        <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-3">
                            <div className="text-sm font-semibold text-red-700 dark:text-red-300">Overdue Bills</div>
                            <ul className="mt-2 text-sm space-y-1">
                                {overdueBills.slice(0,5).map((b)=> (
                                    <li key={b._id} className="py-0.5 flex justify-between items-center text-red-700 dark:text-red-300">
                                        <span className="truncate">{b.title}</span>
                                        <span className="ml-2 font-mono">₹{Number(b.amount||0).toFixed(2)}</span>
                                        <span className="ml-4 text-xs">{new Date(b.dueDate).toLocaleDateString()}</span>
                                    </li>
                                ))}
                            </ul>
                            {overdueBills.length > 5 && (
                                <div className="mt-1 text-xs text-red-600 dark:text-red-400">+{overdueBills.length - 5} more overdue</div>
                            )}
                        </div>
                    )}

                    <ul className="text-sm list-disc pl-5 space-y-2">
                        {filteredAlerts.map((a,i)=> (
                            <li key={i} className={a.type==='budget' ? 'text-red-600 font-medium' : 'text-slate-700 dark:text-slate-300'}>
                                {a.message}
                            </li>
                        ))}
                        {filteredAlerts.length===0 && overdueBills.length===0 && <li className="list-none text-slate-500">All clear! Your budget is under control.</li>}
                    </ul>
                </div>

                {/* Upcoming Bills (Right Panel) */}
                <div className="p-6 rounded-xl shadow-md border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-xl font-semibold mb-4 text-fuchsia-700 dark:text-fuchsia-400">Upcoming Bills 🗓️</h2>
                    {upLoading ? (
                        <div className="text-sm text-slate-500">Loading upcoming bills...</div>
                    ) : upError ? (
                        <div className="text-sm text-red-600">{upError}</div>
                    ) : (
                        <ul className="text-sm divide-y divide-slate-200 dark:divide-slate-700">
                            {upcoming.map((b)=> (
                                <li key={b._id || b.id} className="py-2 flex justify-between items-center">
                                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{b.title || b.billName}</span>
                                    <span className="ml-2 text-red-500 font-mono">₹{Number(b.amount||0).toFixed(2)}</span>
                                    <span className="text-xs text-slate-500 ml-4">{new Date(b.dueDate).toLocaleDateString()}</span>
                                </li>
                            ))}
                            {upcoming.length===0 && <li className="py-2 text-slate-500">No upcoming bills to worry about.</li>}
                        </ul>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;