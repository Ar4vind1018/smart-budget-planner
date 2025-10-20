import React from 'react';
// Note: You must update your import paths if they are different
import Sidebar from './Sidebar'; 
import TopHeader from './TopHeader'; 

const Layout = ({ children }) => {
    return (
        // Main container is full screen and uses a neutral background
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100">
            
            {/* 1. TOP HEADER (Sticks to the very top) */}
            <TopHeader />
            
            {/* 2. SIDEBAR AND MAIN CONTENT WRAPPER */}
            {/* Height is calculated to fill the remaining space below the 56px (h-14) header */}
            <div className="flex min-h-[calc(100vh-56px)]"> 
                
                {/* 3. SIDEBAR (Width handled by Sidebar.jsx's internal state/CSS) */}
                <Sidebar />
                
                {/* 4. MAIN SCROLLING CONTENT AREA */}
                {/* flex-1 ensures the main content takes the rest of the available width */}
                <main className="flex-1 overflow-x-hidden p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;