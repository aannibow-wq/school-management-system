/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  Users as UsersIcon, 
  GraduationCap, 
  BookOpen, 
  CalendarCheck, 
  Trophy, 
  LayoutDashboard,
  LogOut,
  Menu,
  CreditCard,
  Calendar,
  Bell,
  ShieldCheck,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, signInWithGoogle } from './lib/firebase';
import { cn } from './lib/utils';
import { syncUser, getUser } from './lib/schoolService';
import { User as AppUser } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import StudentDashboard from './pages/StudentDashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Classes from './pages/Classes';
import Attendance from './pages/Attendance';
import Results from './pages/Results';
import Fees from './pages/Fees';
import Timetable from './pages/Timetable';
import Notifications from './pages/Notifications';
import Users from './pages/Users';

function AuthGuard({ children, onUserLoaded }: { children: React.ReactNode, onUserLoaded: (user: AppUser | null) => void }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        await syncUser(u);
        const userData = await getUser(u.uid);
        onUserLoaded(userData || null);
      } else {
        onUserLoaded(null);
      }
      setLoading(false);
    });
  }, [onUserLoaded]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5]">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!auth.currentUser) {
    return <Login />;
  }

  return <>{children}</>;
}

function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center"
      >
        <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-6">
          <GraduationCap className="text-white w-8 h-8" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 mb-2">EduFlow Admin</h1>
        <p className="text-gray-500 mb-8">Manage your school with ease and precision.</p>
        
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 py-3 px-4 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Continue with Google
        </button>
        
        <p className="mt-6 text-xs text-gray-400">
          Authorized Admin Access Only
        </p>
      </motion.div>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, to, active }: { icon: any, label: string, to: string, active: boolean, key?: string }) {
  return (
    <Link to={to}>
      <motion.div
        whileHover={{ x: 4 }}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
          active 
            ? "bg-black text-white shadow-lg shadow-black/10" 
            : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        )}
      >
        <Icon size={20} />
        <span className="font-medium text-sm">{label}</span>
      </motion.div>
    </Link>
  );
}

function Layout({ appUser }: { appUser: AppUser }) {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const allMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/', roles: ['admin', 'teacher'] },
    { icon: LayoutDashboard, label: 'My Dashboard', to: '/', roles: ['student'] },
    { icon: GraduationCap, label: 'Students', to: '/students', roles: ['admin', 'teacher'] },
    { icon: UsersIcon, label: 'Teachers', to: '/teachers', roles: ['admin'] },
    { icon: BookOpen, label: 'Classes', to: '/classes', roles: ['admin', 'teacher'] },
    { icon: CalendarCheck, label: 'Attendance', to: '/attendance', roles: ['admin', 'teacher'] },
    { icon: Trophy, label: 'Results', to: '/results', roles: ['admin', 'teacher', 'student'] },
    { icon: CreditCard, label: 'Fees', to: '/fees', roles: ['admin', 'student'] },
    { icon: Calendar, label: 'Timetable', to: '/timetable', roles: ['admin', 'teacher', 'student'] },
    { icon: Bell, label: 'Announcements', to: '/notifications', roles: ['admin', 'teacher', 'student'] },
    { icon: ShieldCheck, label: 'Access', to: '/users', roles: ['admin'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(appUser.role));

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col w-72 bg-white border-r border-gray-100 p-6 sticky top-0 h-screen transition-all",
        !isSidebarOpen && "w-24 px-4"
      )}>
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shrink-0">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          {isSidebarOpen && (
            <span className="font-bold text-xl tracking-tight">EduFlow</span>
          )}
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto max-h-[calc(100vh-250px)] scrollbar-hide">
          {menuItems.map((item) => (
            <SidebarItem 
              key={item.to + item.label}
              icon={item.icon}
              to={item.to}
              active={location.pathname === item.to}
              label={isSidebarOpen ? item.label : ''}
            />
          ))}
        </nav>

        <div className="pt-6 border-t border-gray-100">
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all font-medium text-sm"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 md:block hidden"
            >
              <Menu size={20} />
            </button>
            <h2 className="font-semibold text-gray-900">
              {menuItems.find(i => i.to === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">{appUser.displayName}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{appUser.role}</p>
            </div>
            <img 
              src={appUser.photoURL || `https://ui-avatars.com/api/?name=${appUser.displayName}`} 
              alt="Profile" 
              className="w-9 h-9 rounded-full border border-gray-200"
            />
          </div>
        </header>

        <div className="p-6">
          <Routes>
            <Route path="/" element={appUser.role === 'student' ? <StudentDashboard studentUser={appUser} /> : <Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/teachers" element={<Teachers />} />
            <Route path="/classes" element={<Classes />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/results" element={<Results />} />
            <Route path="/fees" element={<Fees />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/users" element={<Users />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [appUser, setAppUser] = useState<AppUser | null>(null);

  return (
    <Router>
      <AuthGuard onUserLoaded={setAppUser}>
        {appUser && <Layout appUser={appUser} />}
      </AuthGuard>
    </Router>
  );
}
