import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout'; // 1. FIXED: Layout Import
import { useDispatch, useSelector } from 'react-redux';
import { fetchBudgets, setMonthlyBudget } from '../features/budgets/budgetsSlice';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Settings, Plus, Trash2 } from 'lucide-react'; // 2. FIXED: Icon Imports

// Helper component for the Progress Bar (Defined outside the main component)
const BudgetProgress = ({ limit, spent }) => {
    if (!limit) return null;
    const remaining = limit - spent;
    const percent = Math.min(100, (spent / limit) * 100);
    
    let barColor = 'bg-teal-500';
    if (percent > 90) barColor = 'bg-amber-500';
    if (percent > 100) barColor = 'bg-red-600';

    return (
        <div className="mt-4">
            <div className="text-xs font-semibold flex justify-between mb-1">
                <span>Spent: {percent.toFixed(1)}%</span>
                <span className={remaining < 0 ? 'text-red-600' : 'text-teal-600'}>
                    {remaining >= 0 ? `₹${remaining.toFixed(2)} Left` : `₹${Math.abs(remaining).toFixed(2)} Over`}
                </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
                <div 
                    className={`${barColor} h-3 rounded-full`} 
                    style={{ width: `${Math.min(100, percent)}%` }} 
                />
            </div>
        </div>
    );
};


const Budget = () => {
    // REDUX STATE
    // 3. FIXED: Destructuring status and error from useSelector hook
    const dispatch = useDispatch();
    const { currentBudget, status, error } = useSelector((s) => s.budgets); 
    
    // LOCAL STATES
    const [amount, setAmount] = useState(''); // 4. FIXED: amount defined
    const [billForm, setBillForm] = useState({ name: '', amt: '', due: '' }); // 5. FIXED: billForm defined
    const [bills, setBills] = useState([]); // 6. FIXED: bills defined
    const [billError, setBillError] = useState(''); // 7. FIXED: billError defined
    const todayISO = new Date().toISOString().slice(0, 10);

    // --- BILL REMINDER LOGIC (Functions defined here) ---
    
    // 8. FIXED: onBillChange defined
    const onBillChange = (e) => {
        const { name, value } = e.target;
        setBillForm((f) => ({ ...f, [name]: value }));
    };

    // 9. FIXED: addBill defined
    const addBill = async (e) => {
        e.preventDefault();
        setBillError('');
        if (!billForm.name || !billForm.amt || !billForm.due) return setBillError('Please fill all bill fields');
        try {
            const payload = {
                billName: billForm.name.trim(),
                amount: Number(billForm.amt),
                dueDate: new Date(billForm.due).toISOString(),
            };
            const { data } = await api.post('/bills', payload);
            const saved = data.bill;
            setBills((prev) => [saved, ...prev]);
            setBillForm({ name: '', amt: '', due: '' });
            window.dispatchEvent(new Event('bills:changed'));
        } catch (err) {
            console.error(err);
            setBillError(err?.response?.data?.message || 'Failed to add bill');
        }
    };
    
    // 10. FIXED: markPaid defined
    const markPaid = async (id) => {
        try {
            const { data } = await api.put(`/bills/${id}/markPaid`);
            const updated = data.bill;
            setBills((prev) => prev.map((b) => ((b._id || b.id) === id ? updated : b)));
            window.dispatchEvent(new Event('bills:changed'));
        } catch (err) {
            console.error(err);
            setBillError('Failed to mark bill as paid');
        }
    };

    // 11. FIXED: isOverdue defined
    const isOverdue = (b) => (typeof b.overdue === 'boolean' ? b.overdue : (b.status !== 'Paid' && (b.dueDate || '').slice(0,10) < todayISO));
    
    // 12. FIXED: deleteBill defined
    const deleteBill = async (id) => {
        setBillError('');
        const ok = window.confirm('Are you sure you want to delete this paid bill?');
        if (!ok) return;
        try {
            await api.delete(`/bills/${id}`);
            setBills((prev) => prev.filter((b) => (b._id || b.id) !== id));
            toast.success('Bill deleted');
            window.dispatchEvent(new Event('bills:changed'));
        } catch (err) {
            console.error(err);
            setBillError('Failed to delete bill');
            toast.error('Failed to delete bill');
        }
    };
    
    // 13. FIXED: onSetBudget defined
    const onSetBudget = async (e) => {
        e.preventDefault();
        if (!amount) return;
        const res = await dispatch(setMonthlyBudget(amount));
        if (res.meta.requestStatus === 'fulfilled') {
            setAmount('');
            dispatch(fetchBudgets());
        }
    };

    // --- USE EFFECT HOOKS (Fetch initial data) ---
    
    useEffect(() => {
        dispatch(fetchBudgets());
    }, [dispatch]);

    useEffect(() => {
        (async () => {
            try {
                const { data } = await api.get('/bills');
                setBills(data.bills || []);
            } catch (err) {
                console.error(err);
                setBillError('Failed to load bills');
            }
        })();
    }, []);

    // --- JSX (Rendering) ---
    return (
        <Layout> 
            <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100">Budget & Fixed Bills</h1>
            {/* status and error now correctly defined */}
            {status === 'loading' && <div className="p-4 text-center text-teal-600">Loading...</div>} 
            {error && <div className="p-4 text-red-600 text-sm mb-4 border border-red-200 bg-red-50 rounded-lg">{error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> 
                
                {/* 1. Monthly Budget Panel */}
                <div className="p-6 rounded-xl shadow-xl border-2 border-teal-500 dark:border-teal-700 bg-white dark:bg-slate-800 h-full">
                    <h2 className="text-2xl font-bold mb-4 text-teal-700 dark:text-teal-400 flex items-center">
                        <Settings className="w-5 h-5 mr-2" /> Monthly Budget Summary
                    </h2>
                    
                    {/* currentBudget now correctly defined */}
                    {currentBudget ? (
                        <div className="space-y-3 text-lg">
                            <div className="flex justify-between items-center border-b pb-2 dark:border-slate-700">
                                <span>Total Limit:</span>
                                {/* currentBudget now correctly defined */}
                                <span className="font-extrabold text-teal-600">₹{Number(currentBudget.limit || 0).toLocaleString()}</span> 
                            </div>
                            <div className="flex justify-between items-center border-b pb-2 dark:border-slate-700">
                                <span>Spent this month:</span>
                                {/* currentBudget now correctly defined */}
                                <span className="font-semibold text-red-600">₹{Number(currentBudget.spent || 0).toLocaleString()}</span> 
                            </div>
                            <div className="flex justify-between items-center text-xl font-bold pt-2">
                                <span>Remaining:</span>
                                {/* currentBudget now correctly defined */}
                                <span className={currentBudget.remaining < 0 ? 'text-red-600' : 'text-green-600'}>
                                    ₹{Number(currentBudget.remaining || 0).toLocaleString()}
                                </span>
                            </div>
                            
                            {/* BudgetProgress component, receiving defined props */}
                            <BudgetProgress limit={currentBudget.limit} spent={currentBudget.spent} /> 

                            {/* currentBudget now correctly defined */}
                            {currentBudget.exceeded && <div className="text-red-600 font-semibold mt-4 p-2 bg-red-100 dark:bg-red-900/30 rounded">🚨 Warning: You have exceeded your monthly budget!</div>}
                        </div>
                    ) : (
                        <div className="text-lg text-slate-500 py-4">No monthly budget set. Please set a base limit below.</div>
                    )}

                    {/* onSetBudget now correctly defined */}
                    <form onSubmit={onSetBudget} className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 flex gap-3">
                        <input
                            className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 flex-1 focus:ring-teal-500 focus:border-teal-500"
                            placeholder="Set new monthly limit (₹)"
                            type="number"
                            min="0"
                            step="0.01"
                            // amount and setAmount now correctly defined
                            value={amount} 
                            onChange={(e) => setAmount(e.target.value)} 
                        />
                        <button className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold transition duration-150">
                            Update
                        </button>
                    </form>
                </div>

                {/* 2. Bill Reminders Panel */}
                <div className="p-6 rounded-xl shadow-xl border dark:border-slate-700 bg-white dark:bg-slate-800">
                    <h2 className="text-2xl font-bold mb-4 text-pink-700 dark:text-pink-400 flex items-center">
                        <span className="mr-2">📅</span> Bill Reminders
                    </h2>
                    
                    {/* billError now correctly defined */}
                    {billError && <div className="text-red-600 text-sm mb-3 p-2 bg-red-100 dark:bg-red-900/30 rounded">{billError}</div>}
                    
                    {/* Bill Form */}
                    {/* addBill now correctly defined */}
                    <form onSubmit={addBill} className="grid grid-cols-4 gap-3 items-end mb-6 p-3 border rounded-lg bg-slate-50 dark:bg-slate-700/50">
                        <div className="flex flex-col col-span-1">
                            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Bill Name</label>
                            <input
                                name="name"
                                // billForm and onBillChange now correctly defined
                                value={billForm.name} 
                                onChange={onBillChange} 
                                placeholder="Rent, Gym, etc."
                                className="border rounded-lg p-2 dark:bg-slate-800 dark:border-slate-600 text-sm focus:ring-teal-500 focus:border-teal-500"
                                type="text"
                                required
                            />
                        </div>
                        <div className="flex flex-col col-span-1">
                            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Amount (₹)</label>
                            <input
                                name="amt"
                                // billForm and onBillChange now correctly defined
                                value={billForm.amt} 
                                onChange={onBillChange} 
                                placeholder="0.00"
                                className="border rounded-lg p-2 dark:bg-slate-800 dark:border-slate-600 text-sm focus:ring-teal-500 focus:border-teal-500"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                        <div className="flex flex-col col-span-1">
                            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Due Date</label>
                            <input
                                name="due"
                                // billForm and onBillChange now correctly defined
                                value={billForm.due} 
                                onChange={onBillChange} 
                                className="border rounded-lg p-2 dark:bg-slate-800 dark:border-slate-600 text-sm focus:ring-teal-500 focus:border-teal-500"
                                type="date"
                                required
                            />
                        </div>
                        <button className="w-full px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold shadow-md transition duration-150 self-end">
                            Add Bill
                        </button>
                    </form>

                    {/* Bills list Table */}
                    {/* bills now correctly defined */}
                    {bills.length === 0 ? ( 
                        <div className="text-sm text-center text-slate-500 py-4">No recurring bills added yet.</div>
                    ) : (
                        <div className="overflow-x-auto mt-4">
                            <table className="min-w-full text-sm divide-y divide-slate-200 dark:divide-slate-700">
                                <thead>
                                    <tr className="text-left text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/70">
                                        <th className="py-2 px-3">Bill Name</th>
                                        <th className="py-2 px-3">Amount</th>
                                        <th className="py-2 px-3">Due Date</th>
                                        <th className="py-2 px-3">Status</th>
                                        <th className="py-2 px-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* bills now correctly defined */}
                                    {bills.map((b) => { 
                                        // isOverdue now correctly defined
                                        const isBillOverdue = isOverdue(b); 
                                        const statusText = b.status === 'Paid' ? 'Paid' : isBillOverdue ? 'Overdue' : 'Pending';
                                        const statusClass = b.status === 'Paid' ? 'text-green-600' : isBillOverdue ? 'text-red-600 font-bold' : 'text-amber-600';
                                        
                                        return (
                                            <tr key={b._id || b.id} className={`${isBillOverdue ? 'bg-red-50 dark:bg-red-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'} transition duration-100`}>
                                                <td className="py-2 px-3 font-medium">{b.billName || b.name}</td>
                                                <td className="py-2 px-3 font-mono">₹{Number(b.amount || 0).toFixed(2)}</td>
                                                <td className="py-2 px-3 text-sm text-slate-600 dark:text-slate-400">{(b.dueDate || '').toString().slice(0, 10)}</td>
                                                <td className={`py-2 px-3 font-semibold ${statusClass}`}>
                                                    {statusText}
                                                </td>
                                                <td className="py-2 px-3">
                                                    {b.status !== 'Paid' ? (
                                                        <button 
                                                            // markPaid now correctly defined
                                                            onClick={() => markPaid(b._id || b.id)} 
                                                            className="px-3 py-1 text-sm rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition duration-150"
                                                        >
                                                            Pay
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            // deleteBill now correctly defined
                                                            onClick={() => deleteBill(b._id || b.id)} 
                                                            className="px-3 py-1 text-xs rounded-lg bg-red-500 text-white hover:bg-red-600 transition duration-150"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Budget;