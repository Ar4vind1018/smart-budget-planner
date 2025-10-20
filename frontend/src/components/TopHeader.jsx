import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
// IMPORTANT: Replace the path below with the correct path to your UI slice file
import { toggleSidebar } from '../features/ui/uiSlice'; 
import { logout } from '../features/auth/authSlice';

const TopHeader = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    return (
        <header className="flex justify-between items-center h-14 bg-white dark:bg-slate-800 p-4 border-b border-slate-200 dark:border-slate-700 shadow-sm sticky top-0 z-20">
            <div className="flex items-center">
                <button 
                    onClick={() => dispatch(toggleSidebar())} 
                    className="mr-3 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    title="Toggle Sidebar"
                >
                    <Menu className="w-6 h-6 text-teal-600" />
                </button>
                <h1 className="text-xl font-bold text-teal-800 dark:text-teal-400">Smart Budget Planner</h1>
            </div>

            <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">Welcome, User!</span>
                {/* User Profile Avatar */}
                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-bold cursor-pointer">U</div>
                <button
                    onClick={() => { dispatch(logout()); navigate('/login'); }}
                    className="ml-2 inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    title="Log out"
                >
                    <LogOut className="w-4 h-4 mr-1" />
                    Logout
                </button>
            </div>
        </header>
    );
};

export default TopHeader;