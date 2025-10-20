import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LayoutDashboard, Wallet, PiggyBank, Target } from 'lucide-react';

// Helper component for cleaner NavLink rendering
const NavItem = ({ to, label, icon: Icon, isOpen }) => {
    const iconClass = isOpen ? 'mr-3' : 'mx-auto';
    const labelClass = isOpen ? 'block' : 'hidden';

    return (
        <NavLink 
            className={({isActive}) => 
                `flex items-center h-10 transition duration-150 ${isOpen ? 'justify-start' : 'justify-center'} px-3 rounded-lg 
                ${isActive ? 'bg-teal-100 text-teal-700 dark:bg-slate-700 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`
            } 
            to={to}
            title={!isOpen ? label : ''}
        >
            <Icon className={`w-5 h-5 ${iconClass}`} />
            <span className={`${labelClass} whitespace-nowrap`}>{label}</span>
        </NavLink>
    );
};

// Assuming you have Lucide icons defined for your navigation

const Sidebar = () => {
    // Assuming 'ui' is your Redux slice for UI state
    // You need to set up this slice to have a state property named 'sidebarOpen'
    const open = useSelector((s) => s.ui.sidebarOpen); 

    return (
        // The sticky positioning and width transition are key here
        <aside className={`${open ? 'w-60' : 'w-16'} transition-all duration-200 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 h-[calc(100vh-56px)] sticky top-14 flex-shrink-0`}> 
            <nav className="p-3 flex flex-col gap-2 text-sm">
                
                <NavItem to="/" label="Dashboard" icon={LayoutDashboard} isOpen={open} />
                <NavItem to="/transactions" label="Transactions" icon={Wallet} isOpen={open} />
                <NavItem to="/budget" label="Budget" icon={PiggyBank} isOpen={open} />
                <NavItem to="/goals" label="Goals" icon={Target} isOpen={open} />
                <NavItem to="/report" label="Monthly Report" icon={LayoutDashboard} isOpen={open} />

            </nav>
        </aside>
    );
};

export default Sidebar;