import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { register as registerThunk } from '../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { UserPlus } from 'lucide-react'; // Icon for new user/registration

const Register = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { status, error } = useSelector((s) => s.auth);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) return toast.error('Please fill all fields');
        const res = await dispatch(registerThunk(form));
        if (res.meta.requestStatus === 'fulfilled') {
            toast.success('Account created! Welcome to Finesse!');
            // After successful registration, navigate to the Dashboard/Home page
            navigate('/'); 
        } else {
            // Ensure error message is user-friendly
            toast.error(res.payload || error || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-teal-50 dark:bg-slate-900 p-4">
            <form 
                onSubmit={onSubmit} 
                // Enhanced Card Styling: Shadow, rounded corners, and border highlight
                className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-xl shadow-2xl border-t-4 border-teal-500 dark:border-teal-600 transition duration-300"
            >
                <div className="text-center mb-6">
                    <UserPlus className="w-8 h-8 mx-auto text-teal-600 dark:text-teal-400 mb-2" />
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Create Account</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Start your smart budgeting journey.</p>
                </div>

                <div className="space-y-5">
                    {/* Name Input */}
                    <input 
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent dark:bg-slate-900 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition duration-150" 
                        placeholder="Full Name" 
                        value={form.name} 
                        onChange={(e)=>setForm({...form,name:e.target.value})} 
                        required
                    />
                    {/* Email Input */}
                    <input 
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent dark:bg-slate-900 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition duration-150" 
                        placeholder="Email Address" 
                        type="email" 
                        value={form.email} 
                        onChange={(e)=>setForm({...form,email:e.target.value})} 
                        required
                    />
                    {/* Password Input */}
                    <input 
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent dark:bg-slate-900 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition duration-150" 
                        placeholder="Password" 
                        type="password" 
                        value={form.password} 
                        onChange={(e)=>setForm({...form,password:e.target.value})} 
                        required
                    />
                    
                    {/* Submit Button with Loading State and Brand Color */}
                    <button 
                        disabled={status==='loading'} 
                        className="w-full py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 disabled:bg-slate-500 disabled:cursor-not-allowed transition duration-150"
                    >
                        {status==='loading' ? (
                            <span className="flex items-center justify-center">
                                {/* Placeholder for spinner icon */}
                                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">...</svg> 
                                Registering...
                            </span>
                        ) : 'Create Account'}
                    </button>
                </div>

                <p className="text-sm mt-5 text-center text-slate-600 dark:text-slate-400">
                    Already have an account? 
                    <Link 
                        to="/login" 
                        className="text-teal-600 dark:text-teal-400 font-semibold ml-1 hover:underline"
                    >
                        Log in
                    </Link>
                </p>
            </form>
        </div>
    );
};

export default Register;