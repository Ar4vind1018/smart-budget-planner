import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout'; // CORRECTED PATH
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions, setFilters, createTransaction, deleteTransaction } from '../features/transactions/transactionsSlice';
import { fetchGoals } from '../features/goals/goalsSlice';
import { toast } from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';

const Transactions = () => {
    const dispatch = useDispatch();
    const { items, status, filters } = useSelector((s) => s.transactions);
    const [form, setForm] = useState({
        type: 'expense',
        amount: '',
        category: '',
        date: new Date().toISOString().slice(0,10),
        notes: '',
        allocateGoalId: '',
        allocateAmount: '',
    });
    const goals = useSelector((s) => s.goals.items);

    useEffect(() => {
        dispatch(fetchTransactions(filters));
    }, [dispatch, filters]);

    useEffect(() => {
        if (form.type === 'income') dispatch(fetchGoals());
    }, [dispatch, form.type]);

    const onAdd = async (e) => {
        e.preventDefault();
        const { type, amount, category, date } = form;
        if (!type || !amount || !category || !date) return toast.error('Please fill all required fields');
        const payload = {
            type,
            amount: Number(amount),
            category,
            date: new Date(date).toISOString(),
            notes: form.notes || undefined,
        };
        if (type === 'income' && form.allocateGoalId && Number(form.allocateAmount) > 0) {
            payload.allocateGoalId = form.allocateGoalId;
            payload.allocateAmount = Number(form.allocateAmount);
        }
        const res = await dispatch(createTransaction(payload));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Transaction added');
            setForm({ ...form, amount: '', category: '', notes: '', allocateGoalId: '', allocateAmount: '' });
            dispatch(fetchTransactions(filters));
        } else {
            toast.error(res.payload || 'Failed to add');
        }
    };

    return (
        <Layout>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Transaction History</h1>
            </div>

            {/* Add Transaction Form - ENHANCED STYLING */}
            <div className="p-6 rounded-xl shadow-lg border-2 border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-800 mb-8">
                <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Record New Transaction</h2>
                <form onSubmit={onAdd} className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    
                    {/* Type Selector (Visually enhanced) */}
                    <select 
                        className={`border rounded-lg p-3 font-semibold transition duration-150 ${
                            form.type === 'income' ? 'bg-green-100 border-green-500 text-green-700' : 
                            'bg-red-100 border-red-500 text-red-700'
                        } dark:bg-slate-700 dark:border-slate-600 dark:text-white`}
                        value={form.type} 
                        onChange={(e)=>setForm({...form,type:e.target.value})}
                        required
                    >
                        <option value="income">💰 Income</option>
                        <option value="expense">💸 Expense</option>
                    </select>
                    
                    {/* Input Fields */}
                    <input className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" placeholder="Amount (₹)" type="number" step="0.01" min="0" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})} required/>
                    <input className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" placeholder="Category (e.g., Salary, Groceries)" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} required/>
                    <input className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})} required/>
                    <input className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 md:col-span-2 focus:ring-teal-500 focus:border-teal-500" placeholder="Notes (e.g., Monthly salary, Dinner with family)" value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} />

                    {/* Allocation for income */}
                    {form.type === 'income' && (
                        <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-6 gap-4 border-t border-dashed border-teal-400 pt-4 mt-2">
                            <div className="md:col-span-3 flex items-center">
                                <span className="text-sm mr-2 font-medium text-slate-600 dark:text-slate-400">Allocate to goal:</span>
                                <select
                                    className="border rounded-lg p-3 flex-1 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                                    value={form.allocateGoalId}
                                    onChange={(e)=>setForm({...form, allocateGoalId: e.target.value})}
                                >
                                    <option value="">Select goal (optional)</option>
                                    {goals.filter(g=>g.status==='in-progress').map(g=> (
                                        <option key={g._id} value={g._id}>{g.goalName} (₹{Number(g.currentAmount||0).toLocaleString()} / ₹{Number(g.targetAmount||0).toLocaleString()})</option>
                                    ))}
                                </select>
                            </div>
                            <input
                                className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 md:col-span-3 focus:ring-teal-500 focus:border-teal-500"
                                placeholder="Allocation amount (optional)"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.allocateAmount}
                                onChange={(e)=>setForm({...form, allocateAmount: e.target.value})}
                            />
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="md:col-span-6 flex justify-end">
                        <button className="px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold transition duration-150 shadow-md hover:shadow-lg">
                            <Plus size={18} className="inline mr-1"/>
                            Add Transaction
                        </button>
                    </div>
                </form>
            </div>

            {/* Filtering Controls */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-lg bg-slate-100 dark:bg-slate-800 mb-6 border dark:border-slate-700">
                <select className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" value={filters.type} onChange={(e)=>dispatch(setFilters({type:e.target.value}))}>
                    <option value="all">All Types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                </select>
                <input className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 md:col-span-1 focus:ring-teal-500 focus:border-teal-500" placeholder="Filter by Category" onChange={(e)=>dispatch(setFilters({category:e.target.value||'all'}))} />
                <input type="date" title="Start Date (From)" className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" onChange={(e)=>dispatch(setFilters({from:e.target.value||null}))} />
                <input type="date" title="End Date (To)" className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500" onChange={(e)=>dispatch(setFilters({to:e.target.value||null}))} />
                <button className="px-3 py-1 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition duration-150">
                    <Search size={20} className="inline mr-1" />
                    Search
                </button>
            </div>

            {/* Transaction History Table */}
            <div className="overflow-x-auto border rounded-xl shadow-md dark:border-slate-700 bg-white dark:bg-slate-800">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-200 dark:bg-slate-700 border-b-2 border-teal-600 dark:border-teal-500">
                        <tr>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Date</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Type</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Category</th>
                            <th className="text-right p-3 font-bold text-slate-700 dark:text-slate-200">Amount</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Notes</th>
                            <th className="p-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {status==='loading' && (
                            <tr><td colSpan="6" className="p-6 text-center text-teal-600">Loading Transactions...</td></tr>
                        )}
                        {items.map((t) => (
                            <tr 
                                key={t._id || t.id} 
                                className="border-t dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition duration-100"
                            >
                                <td className="p-3 text-xs text-slate-500">{(t.date || '').toString().slice(0,10)}</td>
                                <td className={`p-3 capitalize font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.type}
                                </td>
                                <td className="p-3">
                                    <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300">
                                        {t.category}
                                    </span>
                                </td>
                                <td className={`p-3 text-right font-mono font-bold ${t.type === 'income' ? 'text-green-700' : 'text-red-700'}`}>
                                    ₹{Number(t.amount).toFixed(2)}
                                </td>
                                <td className="p-3 max-w-xs truncate text-slate-600 dark:text-slate-400">
                                    {t.notes || '—'}
                                </td>
                                <td className="p-3 text-center">
                                    <button
                                        type="button"
                                        onClick={async ()=>{
                                            const id = t._id || t.id;
                                            const res = await dispatch(deleteTransaction(id));
                                            if (res.meta.requestStatus === 'fulfilled') {
                                                toast.success('Deleted');
                                                dispatch(fetchTransactions(filters));
                                            } else {
                                                toast.error(res.payload || 'Failed to delete');
                                            }
                                        }}
                                        className="px-3 py-1 text-xs rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition duration-150"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {status==='succeeded' && items.length===0 && (
                            <tr><td colSpan="6" className="p-6 text-center text-slate-500">No transactions match the current filters.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center mt-6 gap-4 items-center">
                <button 
                    className="px-4 py-2 border rounded-lg dark:border-slate-700 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition duration-150" 
                    onClick={()=>dispatch(setFilters({page: Math.max(1, filters.page-1)}))}
                    disabled={filters.page <= 1}
                >
                    Previous
                </button>
                <span className="px-2 font-medium">Page {filters.page}</span>
                <button 
                    className="px-4 py-2 border rounded-lg dark:border-slate-700 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition duration-150" 
                    onClick={()=>dispatch(setFilters({page: filters.page+1}))}
                    // Simple check for if the last page has been reached
                    // Note: You may need actual total count from API for accurate 'Next' button disabling
                >
                    Next
                </button>
            </div>
        </Layout>
    );
};

export default Transactions;