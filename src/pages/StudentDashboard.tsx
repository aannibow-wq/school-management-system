/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Calendar, 
  CreditCard, 
  Bell, 
  Clock, 
  Trophy,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  getAttendance, 
  getResults, 
  getFees, 
  getNotifications,
  getStudents
} from '../lib/schoolService';
import { Attendance, Result, Fee, Notification, User, Student } from '../types';
import { cn, formatDate } from '../lib/utils';

export default function StudentDashboard({ studentUser }: { studentUser: User }) {
  const [stats, setStats] = useState({
    attendanceRate: 0,
    paidFees: true,
    recentGrade: 'A',
    announcements: 0
  });
  const [recentNotifications, setRecentNotifications] = useState<Notification[]>([]);
  const [classmates, setClassmates] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [studentInfo, setStudentInfo] = useState<Student | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      
      const allStudents = await getStudents();
      const currentStudent = allStudents?.find(s => s.email === studentUser.email);
      setStudentInfo(currentStudent || null);

      const [attendance, fees, notifications] = await Promise.all([
        getAttendance(currentStudent?.classId),
        getFees(currentStudent?.id),
        getNotifications()
      ]);

      if (currentStudent?.classId) {
        setClassmates(allStudents?.filter(s => s.classId === currentStudent.classId && s.id !== currentStudent.id) || []);
      }

      const studentAttendance = attendance?.filter(a => a.studentId === currentStudent?.id) || [];
      const presentCount = studentAttendance.filter(a => a.status === 'present').length;
      const rate = studentAttendance.length > 0 ? (presentCount / studentAttendance.length) * 100 : 0;

      // Fees status
      const hasUnpaid = fees?.some(f => f.status !== 'paid');

      setStats({
        attendanceRate: Math.round(rate),
        paidFees: !hasUnpaid,
        recentGrade: 'Pending',
        announcements: notifications?.length || 0
      });

      setRecentNotifications(notifications?.slice(0, 3) || []);
      setLoading(false);
    }
    loadData();
  }, [studentUser.email]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-black rounded-[40px] p-10 text-white overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-bold mb-4"
          >
            Welcome back, {studentUser.displayName}!
          </motion.h1>
          <p className="text-white/60 text-lg">
            {studentInfo 
              ? `You're doing great in ${studentInfo.classId}. Here's what's happening today.` 
              : "Welcome to EduFlow. Please contact administration to link your student record."}
          </p>
        </div>
        <GraduationCap className="absolute -right-10 -bottom-10 text-white/5 w-64 h-64" />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
          icon={Clock} 
          label="Attendance" 
          value={`${stats.attendanceRate}%`} 
          color="bg-blue-500" 
          desc="Current Semester"
        />
        <StatCard 
          icon={CreditCard} 
          label="Fee Status" 
          value={stats.paidFees ? "Up to Date" : "Payment Due"} 
          color={stats.paidFees ? "bg-green-500" : "bg-red-500"}
          desc={stats.paidFees ? "All cleared" : "Check details"}
        />
        <StatCard 
          icon={Trophy} 
          label="Latest Grade" 
          value={stats.recentGrade} 
          color="bg-purple-500"
          desc="Last Exam"
        />
        <StatCard 
          icon={Bell} 
          label="Announcements" 
          value={stats.announcements.toString()} 
          color="bg-orange-500"
          desc="New updates"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Notifications & Schedule */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Latest Announcements</h3>
              <button className="text-sm font-semibold text-gray-500 hover:text-black transition-colors">View All</button>
            </div>
            <div className="space-y-4">
              {recentNotifications.length > 0 ? (
                recentNotifications.map((notif, i) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex gap-6 hover:shadow-md transition-shadow"
                  >
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center shrink-0">
                      <Bell className="text-gray-900" size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-gray-900">{notif.title}</h4>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{formatDate(notif.createdAt)}</span>
                      </div>
                      <p className="text-gray-500 text-sm italic">{notif.content}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="bg-white p-8 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400 font-medium">
                  No notifications for you yet.
                </div>
              )}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">My Classmates</h3>
            </div>
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Student</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {classmates.map(c => (
                    <tr key={c.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-black/5 rounded-lg flex items-center justify-center font-bold text-xs uppercase">
                            {c.name.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-900 text-sm">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500 font-mono">{c.studentId}</td>
                    </tr>
                  ))}
                  {classmates.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-8 text-center text-gray-400 italic">No other students in your class.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Student Card & Progress */}
        <div className="space-y-8">
          <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-xl font-bold">Profile Info</h3>
            <div className="flex flex-col items-center text-center space-y-4">
              <img 
                src={studentUser.photoURL || `https://ui-avatars.com/api/?name=${studentUser.displayName}`} 
                alt="" 
                className="w-24 h-24 rounded-3xl border-4 border-gray-50"
              />
              <div>
                <p className="text-2xl font-bold text-gray-900">{studentUser.displayName}</p>
                <p className="text-gray-500 font-medium">{studentInfo?.studentId || 'No Student ID'}</p>
              </div>
              <div className="w-full h-[1px] bg-gray-100" />
              <div className="grid grid-cols-2 w-full gap-4">
                <div className="text-left">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1 text-center">Class</p>
                  <p className="font-bold text-gray-900 bg-gray-50 p-3 rounded-2xl text-center">{studentInfo?.classId || 'N/A'}</p>
                </div>
                 <div className="text-left">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1 text-center">Status</p>
                  <p className="font-bold text-green-600 bg-green-50 p-3 rounded-2xl text-center">Active</p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white shadow-xl shadow-indigo-100 mb-6">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Calendar className="text-white" size={20} />
                </div>
                <h3 className="font-bold">Next Class</h3>
             </div>
             <div>
                <p className="text-indigo-200 text-sm mb-1 uppercase tracking-widest font-bold">In 15 Minutes</p>
                <p className="text-2xl font-bold tracking-tight">Advanced Mathematics</p>
                <p className="text-indigo-100 flex items-center gap-2 mt-2">
                  <Clock size={16} /> 09:30 AM - Room 402
                </p>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, desc }: { icon: any, label: string, value: string, color: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4"
    >
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white", color)}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-[10px] text-gray-500 mt-1">{desc}</p>
      </div>
    </motion.div>
  );
}
