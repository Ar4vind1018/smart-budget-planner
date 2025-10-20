import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { toggleSidebar, toggleDarkMode } from '../features/ui/uiSlice';
import { logout } from '../features/auth/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const darkMode = useSelector((s) => s.ui.darkMode);

  return (
    <nav className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <button onClick={() => dispatch(toggleSidebar())} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Toggle sidebar">
          <span className="i">☰</span>
        </button>

        {/* Nav tabs */}
        <div className="flex-1">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 overflow-hidden">
            <NavLink
              to="/"
              end
              className={({isActive}) => `px-3 sm:px-4 py-1.5 text-sm ${isActive ? 'bg-white dark:bg-slate-900 text-primary-700 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-900/70'}`}
            >Dashboard</NavLink>
            <NavLink
              to="/transactions"
              className={({isActive}) => `px-3 sm:px-4 py-1.5 text-sm ${isActive ? 'bg-white dark:bg-slate-900 text-primary-700 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-900/70'}`}
            >Transactions</NavLink>
            <NavLink
              to="/budget"
              className={({isActive}) => `px-3 sm:px-4 py-1.5 text-sm ${isActive ? 'bg-white dark:bg-slate-900 text-primary-700 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-900/70'}`}
            >Budget</NavLink>
            <NavLink
              to="/goals"
              className={({isActive}) => `px-3 sm:px-4 py-1.5 text-sm ${isActive ? 'bg-white dark:bg-slate-900 text-primary-700 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-900/70'}`}
            >Goals</NavLink>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => dispatch(toggleDarkMode())} className="px-3 py-1 text-sm rounded border border-slate-300 dark:border-slate-600">
            {darkMode ? 'Light' : 'Dark'}
          </button>
          {user ? (
            <button onClick={() => dispatch(logout())} className="px-3 py-1 text-sm rounded bg-red-500 text-white">Logout</button>
          ) : null}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
