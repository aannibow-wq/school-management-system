/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Users, BookOpen, Clock, TrendingUp, ChevronRight } from 'lucide-react';
import { getStudents, getTeachers, getClasses, getFees, getNotifications } from '../lib/schoolService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { Student } from '../types';

const data = [
  { name: 'Jan', students: 400 },
  { name: 'Feb', students: 600 },
  { name: 'Mar', students: 800 },
  { name: 'Apr', students: 1000 },
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classes: 0,
    pendingFees: 0,
    announcements: 0,
  });
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      const [students, teachers, classes, fees, notifications] = await Promise.all([
        getStudents(),
        getTeachers(),
        getClasses(),
        getFees(),
        getNotifications()
      ]);

      setStats({
        students: students?.length || 0,
        teachers: teachers?.length || 0,
        classes: classes?.length || 0,
        pendingFees: fees?.filter(f => f.status !== 'paid').length || 0,
        announcements: notifications?.length || 0,
      });

      // Get last 5 students sorted by createdAt
      if (students) {
        const sorted = [...students].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ).slice(0, 5);
        setRecentStudents(sorted);
      }

      setLoading(false);
    }
    loadStats();
  }, []);

  const cards = [
    { label: 'Total Students', value: stats.students, icon: GraduationCap, color: 'bg-blue-500', to: '/students' },
    { label: 'Total Teachers', value: stats.teachers, icon: Users, color: 'bg-green-500', to: '/teachers' },
    { label: 'Total Classes', value: stats.classes, icon: BookOpen, color: 'bg-purple-500', to: '/classes' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <Link to={card.to} key={card.label}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-all cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{card.label}</p>
                <h3 className="text-3xl font-bold tracking-tight text-gray-900">
                  {loading ? '...' : card.value}
                </h3>
              </div>
              <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg overflow-hidden relative`}>
                <card.icon size={24} />
                <div className="absolute -right-2 -bottom-2 opacity-10 scale-150">
                  <card.icon size={48} />
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold">Enrollment Analytics</h3>
              <p className="text-sm text-gray-400">Student growth projections</p>
            </div>
            <div className="flex items-center gap-2 text-green-500 font-bold bg-green-50 px-3 py-1 rounded-xl">
              <TrendingUp size={16} />
              <span>+12%</span>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#000000" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="students" stroke="#000000" strokeWidth={3} fillOpacity={1} fill="url(#colorStudents)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Recent Enrollments</h3>
            <Link to="/students" className="text-sm font-semibold text-gray-400 hover:text-black transition-colors flex items-center gap-1 group">
              See All <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="space-y-3">
            {recentStudents.map((student) => (
              <div key={student.id} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 group-hover:bg-black group-hover:text-white rounded-xl flex items-center justify-center font-bold transition-all">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500 font-mono">{student.studentId}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-[10px] font-bold text-gray-500 uppercase">
                    {student.classId}
                  </span>
                </div>
              </div>
            ))}
            {recentStudents.length === 0 && (
              <div className="py-12 text-center text-gray-400 italic">No recent enrollments.</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
