import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import { fetchGoals, createGoal, contributeToGoal, updateGoalStatus, deleteGoal } from '../features/goals/goalsSlice';
import { toast } from 'react-hot-toast';
import { TrendingUp, Plus, Trash2 } from 'lucide-react';

export default function Goals() {
    const dispatch = useDispatch();
    const { items, status, error } = useSelector((s) => s.goals);

    const [form, setForm] = useState({
        goalName: '',
        targetAmount: '',
        targetDate: new Date().toISOString().slice(0, 10),
        type: 'saving',
    });

    const [contrib, setContrib] = useState({}); // { [goalId]: amount }
    const [statusEdit, setStatusEdit] = useState({}); // { [goalId]: status }

    useEffect(() => {
        dispatch(fetchGoals());
    }, [dispatch]);

    const onCreate = async (e) => {
        e.preventDefault();
        if (!form.goalName || !form.targetAmount || !form.targetDate) {
            return toast.error('Please fill all required fields');
        }
        const payload = {
            goalName: form.goalName,
            targetAmount: Number(form.targetAmount),
            targetDate: new Date(form.targetDate).toISOString(),
            type: form.type,
        };
        const res = await dispatch(createGoal(payload));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Goal created');
            setForm({ ...form, goalName: '', targetAmount: '' });
        } else {
            toast.error(res.payload || 'Failed to create goal');
        }
    };

    const onContribute = async (id) => {
        const amount = Number(contrib[id] || 0);
        if (!amount || amount <= 0) return toast.error('Enter a valid amount to contribute');
        const res = await dispatch(contributeToGoal({ id, amount }));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Contribution added');
            setContrib({ ...contrib, [id]: '' });
        } else {
            toast.error(res.payload || 'Failed to contribute');
        }
    };

    const onChangeStatus = async (id) => {
        const statusVal = statusEdit[id];
        if (!statusVal) return;
        const res = await dispatch(updateGoalStatus({ id, status: statusVal }));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Status updated');
        } else {
            toast.error(res.payload || 'Failed to update status');
        }
    };

    const onDelete = async (id) => {
        const ok = window.confirm('Are you sure you want to delete this goal?');
        if (!ok) return;
        const res = await dispatch(deleteGoal(id));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Deleted');
        } else {
            toast.error(res.payload || 'Failed to delete');
        }
    };

    const reminderFor = (g) => {
        if (!g?.targetDate || (g.status && g.status !== 'in-progress')) return null;
        const target = new Date(g.targetDate);
        const now = new Date();
        
        // Calculate months difference
        let months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()) + 1;
        if (months < 1) months = 1;

        const remaining = Math.max(0, Number(g.targetAmount || 0) - Number(g.currentAmount || 0));
        if (remaining <= 0) return null;
        
        const perMonth = Math.ceil(remaining / months);
        return `You need ₹${perMonth.toLocaleString()} per month to stay on track.`;
    };

    return (
        <Layout>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                    <TrendingUp className="w-6 h-6 mr-2 text-teal-600" /> Financial Goals
                </h1>
            </div>

            {/* Create Goal Form - ENHANCED STYLING */}
            <div className="p-6 rounded-xl shadow-lg border-2 border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 mb-8">
                <h2 className="text-xl font-semibold mb-4 text-teal-700 dark:text-teal-400">Set a New Financial Goal</h2>
                <form onSubmit={onCreate} className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <input
                        className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 md:col-span-2 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="Goal name (e.g., Vacation fund, New laptop)"
                        value={form.goalName}
                        onChange={(e) => setForm({ ...form, goalName: e.target.value })}
                        required
                    />
                    <input
                        className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="Target amount (₹)"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.targetAmount}
                        onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                        required
                    />
                    <input
                        className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                        type="date"
                        title="Target Completion Date"
                        value={form.targetDate}
                        onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                        required
                    />
                    <select
                        className="border rounded-lg p-3 dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                        <option value="saving">Type: Saving</option>
                        <option value="purchase">Type: Major Purchase</option>
                    </select>
                    <div className="md:col-span-1 flex justify-end items-center">
                        <button className="px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold transition duration-150 shadow-md">
                            <Plus className="w-5 h-5 inline mr-1" /> Add Goal
                        </button>
                    </div>
                </form>
            </div>

            {/* Goals List Table - ENHANCED STYLING */}
            <div className="overflow-x-auto border rounded-xl shadow-md dark:border-slate-700 bg-white dark:bg-slate-800">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-200 dark:bg-slate-700 border-b-2 border-teal-600 dark:border-teal-500">
                        <tr>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Goal & Reminder</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200 w-48">Progress</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Target Date</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200">Status</th>
                            <th className="text-left p-3 font-bold text-slate-700 dark:text-slate-200 w-72">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {status === 'loading' && (
                            <tr><td colSpan="5" className="p-6 text-center text-teal-600">Loading Goals...</td></tr>
                        )}
                        {error && status !== 'loading' && (
                            <tr><td colSpan="5" className="p-6 text-center text-red-500">{error}</td></tr>
                        )}
                        {items.map((g) => {
                            const progress = Math.min(100, Math.round((Number(g.currentAmount || 0) / Number(g.targetAmount || 1)) * 100));
                            const progressColor = (g.status === 'completed' || progress >= 100) ? 'bg-green-600' : 'bg-teal-600';
                            const isCompleted = g.status === 'completed' || progress >= 100;
                            const statusClass = g.status === 'completed' ? 'text-green-600 font-bold' : g.status === 'failed' ? 'text-red-600' : 'text-amber-600';

                            return (
                                <tr key={g._id} className="border-t dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition duration-100 align-top">
                                    <td className="p-3">
                                        <div className="font-bold text-slate-800 dark:text-slate-100">
                                            {g.goalName} {isCompleted && <span title="Completed" className="text-green-500">🎉</span>}
                                        </div>
                                        <div className="text-sm font-mono text-slate-600 dark:text-slate-400">
                                            ₹{Number(g.currentAmount || 0).toLocaleString()} / ₹{Number(g.targetAmount || 0).toLocaleString()}
                                        </div>
                                        {reminderFor(g) && (
                                            <div className="text-xs text-blue-700 dark:text-blue-400 mt-1 p-1 bg-blue-50 dark:bg-blue-900/30 rounded">
                                                💡 {reminderFor(g)}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-3">
                                        <div className="flex flex-col items-start w-full">
                                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 mb-1">
                                                <div className={`${progressColor} h-3 rounded-full`} style={{ width: `${progress}%` }} />
                                            </div>
                                            <span className="text-sm font-semibold">{progress}%</span>
                                        </div>
                                    </td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{(g.targetDate || '').toString().slice(0, 10)}</td>
                                    <td className="p-3">
                                        <div className={`capitalize font-semibold ${statusClass}`}>
                                            {g.status || 'in-progress'}
                                        </div>
                                        <div className="text-xs text-slate-500">{g.type || 'saving'}</div>
                                    </td>
                                    <td className="p-3 w-72">
                                        <div className="flex flex-col gap-2">
                                            {/* Contribution Row */}
                                            <div className="flex items-center gap-2">
                                                <input
                                                    className="border rounded-lg p-2 w-24 text-sm dark:bg-slate-900 dark:border-slate-700 focus:ring-teal-500 focus:border-teal-500"
                                                    placeholder="Amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={contrib[g._id] ?? ''}
                                                    onChange={(e) => setContrib({ ...contrib, [g._id]: e.target.value })}
                                                    disabled={isCompleted}
                                                />
                                                <button
                                                    className="px-3 py-2 text-xs rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-medium transition duration-150 disabled:bg-slate-400"
                                                    type="button"
                                                    onClick={() => onContribute(g._id)}
                                                    disabled={isCompleted || !contrib[g._id]}
                                                >
                                                    Contribute
                                                </button>
                                            </div>
                                            
                                            {/* Status and Delete Row */}
                                            <div className="flex items-center gap-2">
                                                <select
                                                    className="border rounded-lg p-2 text-xs dark:bg-slate-900 dark:border-slate-700 w-24"
                                                    value={statusEdit[g._id] ?? g.status ?? 'in-progress'}
                                                    onChange={(e) => setStatusEdit({ ...statusEdit, [g._id]: e.target.value })}
                                                >
                                                    <option value="in-progress">In progress</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="failed">Failed</option>
                                                </select>
                                                <button
                                                    className="px-3 py-2 text-xs rounded-lg bg-slate-600 hover:bg-slate-700 text-white font-medium transition duration-150"
                                                    type="button"
                                                    onClick={() => onChangeStatus(g._id)}
                                                >
                                                    Update Status
                                                </button>
                                                <button
                                                    className="px-3 py-2 text-xs rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition duration-150"
                                                    type="button"
                                                    onClick={() => onDelete(g._id)}
                                                >
                                                    <Trash2 className="w-3 h-3 inline"/> Delete
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        {status === 'succeeded' && items.length === 0 && (
                            <tr><td colSpan="5" className="p-6 text-center text-lg text-slate-500">Start your first goal today! It's the smart way to save.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
}