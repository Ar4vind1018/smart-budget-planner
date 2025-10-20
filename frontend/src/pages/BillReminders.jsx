import React, { useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { Plus, CheckCircle, Clock } from 'lucide-react'; // Added icons

const emptyForm = { name: '', amount: '', dueDate: '' };

const BillReminders = () => {
    const [form, setForm] = useState(emptyForm);
    const [bills, setBills] = useState([]);
    const [formError, setFormError] = useState(''); // State for form errors

    const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const addBill = (e) => {
        e.preventDefault();
        setFormError('');
        if (!form.name || !form.amount || !form.dueDate) {
            setFormError('Please fill in all fields (Name, Amount, and Due Date).');
            return;
        }

        const newBill = {
            id: Date.now().toString(),
            name: form.name.trim(),
            amount: Number(form.amount),
            dueDate: form.dueDate,
            status: 'Pending',
        };
        setBills((prev) => [newBill, ...prev].sort((a,b) => a.dueDate.localeCompare(b.dueDate))); // Sort by due date
        setForm(emptyForm);
    };

    const markPaid = (id) => {
        setBills((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Paid' } : b)));
    };

    // Correctly defined status check
    const isOverdue = (bill) => bill.status !== 'Paid' && bill.dueDate < todayISO;

    return (
        <Layout>
            <h1 className="text-3xl font-bold mb-6 text-slate-800 dark:text-slate-100 flex items-center">
                <Clock className="w-6 h-6 mr-2 text-pink-600" /> Bill Reminders
            </h1>

            {/* Add Bill Card - ENHANCED STYLING */}
            <div className="p-6 rounded-xl shadow-lg border dark:border-slate-700 bg-white dark:bg-slate-800 mb-6">
                <h2 className="text-xl font-semibold mb-4 text-pink-700 dark:text-pink-400">Schedule New Fixed Bill</h2>
                
                {formError && (
                    <div className="p-3 mb-4 text-sm font-medium text-red-700 bg-red-100 dark:bg-red-900/30 rounded-lg">
                        {formError}
                    </div>
                )}

                <form onSubmit={addBill} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"> {/* Increased gap */}
                    <div className="flex flex-col gap-1">
                        <label className="text-sm text-slate-600 dark:text-slate-400 font-medium">Bill Name</label>
                        <input
                            name="name"
                            value={form.name}
                            onChange={onChange}
                            placeholder="e.g., Internet, Rent"
                            className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                            type="text"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm text-slate-600 dark:text-slate-400 font-medium">Amount (₹)</label>
                        <input
                            name="amount"
                            value={form.amount}
                            onChange={onChange}
                            placeholder="0.00"
                            className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-sm text-slate-600 dark:text-slate-400 font-medium">Due Date</label>
                        <input
                            name="dueDate"
                            value={form.dueDate}
                            onChange={onChange}
                            className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                            type="date"
                            required
                        />
                    </div>
                    <div>
                        <button className="w-full px-4 py-3 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold transition duration-150 shadow-md">
                            <Plus className="w-5 h-5 inline mr-1" /> Add Bill
                        </button>
                    </div>
                </form>
            </div>

            {/* Bills List - ENHANCED STYLING */}
            <div className="p-6 rounded-xl shadow-lg border dark:border-slate-700 bg-white dark:bg-slate-800">
                <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Bill Status Summary</h2>
                
                {bills.length === 0 ? (
                    <div className="text-lg text-center text-slate-500 py-6">All clear! No upcoming bills added.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm divide-y divide-slate-200 dark:divide-slate-700">
                            <thead>
                                <tr className="text-left text-slate-700 dark:text-300 bg-slate-100 dark:bg-slate-700/70">
                                    <th className="py-3 px-4 font-bold">Bill Name</th>
                                    <th className="py-3 px-4 font-bold">Amount</th>
                                    <th className="py-3 px-4 font-bold">Due Date</th>
                                    <th className="py-3 px-4 font-bold">Status</th>
                                    <th className="py-3 px-4 font-bold">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bills.map((b) => {
                                    const overdue = isOverdue(b);
                                    const statusClass = b.status === 'Paid' ? 'text-green-600' : overdue ? 'text-red-600 font-bold' : 'text-amber-600';
                                    const rowClass = overdue ? 'bg-red-50 dark:bg-red-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50';

                                    return (
                                        <tr key={b.id} className={`${rowClass} transition duration-100 border-b dark:border-slate-700`}>
                                            <td className="py-3 px-4 font-medium">{b.name}</td>
                                            <td className="py-3 px-4 font-mono text-slate-800 dark:text-slate-200">₹{Number(b.amount || 0).toFixed(2)}</td>
                                            <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">{b.dueDate}</td>
                                            <td className={`py-3 px-4 font-semibold ${statusClass}`}>
                                                {b.status === 'Paid' ? 'Paid' : overdue ? 'Overdue' : 'Pending'}
                                            </td>
                                            <td className="py-3 px-4">
                                                {b.status !== 'Paid' ? (
                                                    <button
                                                        onClick={() => markPaid(b.id)}
                                                        className="px-3 py-1 text-sm rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition duration-150"
                                                    >
                                                        Mark Paid
                                                    </button>
                                                ) : (
                                                    <span className="text-green-500 flex items-center font-medium">
                                                        <CheckCircle className="w-4 h-4 mr-1" /> Cleared
                                                    </span>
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
        </Layout>
    );
};

export default BillReminders;