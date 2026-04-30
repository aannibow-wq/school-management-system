/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Plus, X, BookOpen, User } from 'lucide-react';
import { getClasses, getTeachers, getTimetables, addTimetableEntry } from '../lib/schoolService';
import { Class, Teacher, Timetable } from '../types';
import { cn } from '../lib/utils';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

export default function TimetablePage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    day: 'Monday' as Timetable['day'],
    subject: '',
    startTime: '08:00',
    endTime: '09:00',
    teacherId: ''
  });

  const loadData = async () => {
    setLoading(true);
    const [c, t, tt] = await Promise.all([getClasses(), getTeachers(), getTimetables()]);
    setClasses(c || []);
    setTeachers(t || []);
    setTimetables(tt || []);
    if (c && c.length > 0 && !selectedClassId) setSelectedClassId(c[0].id);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      alert('Please select a class first.');
      return;
    }
    await addTimetableEntry({
      ...formData,
      classId: selectedClassId
    });
    setModalOpen(false);
    setFormData({ day: 'Monday', subject: '', startTime: '08:00', endTime: '09:00', teacherId: '' });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto">
          {classes.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className={cn(
                "px-5 py-2 rounded-xl text-sm font-semibold transition-all shrink-0",
                selectedClassId === c.id 
                  ? "bg-black text-white shadow-lg" 
                  : "bg-white text-gray-500 border border-gray-100"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl font-medium"
        >
          <Plus size={20} />
          Add Schedule
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {DAYS.map(day => (
          <div key={day} className="space-y-4">
            <h3 className="font-bold text-gray-900 border-b border-gray-200 pb-2 flex items-center justify-between">
              {day}
              <span className="text-xs text-gray-400 font-normal">Weekdays</span>
            </h3>
            <div className="space-y-3">
              {timetables
                .filter(t => t.classId === selectedClassId && t.day === day)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((entry, i) => {
                  const teacher = teachers.find(t => t.id === entry.teacherId);
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:border-black/20 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 py-1 bg-gray-50 rounded-lg">
                          {entry.startTime} - {entry.endTime}
                        </span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm mb-1">{entry.subject}</h4>
                      {teacher && (
                        <div className="flex items-center gap-1.5 text-gray-500">
                          <User size={12} />
                          <span className="text-xs">{teacher.name}</span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              {timetables.filter(t => t.classId === selectedClassId && t.day === day).length === 0 && (
                <div className="py-8 text-center text-gray-300 text-xs italic">
                  Free Day
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Add Schedule</h3>
                <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X size={20} /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Day</label>
                  <select 
                    value={formData.day} 
                    onChange={e => setFormData({...formData, day: e.target.value as Timetable['day']})}
                    className="w-full p-3 bg-gray-50 border rounded-xl outline-none"
                  >
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Subject</label>
                  <input 
                    required type="text" value={formData.subject} 
                    onChange={e => setFormData({...formData, subject: e.target.value})}
                    className="w-full p-3 bg-gray-50 border rounded-xl outline-none" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">Start Time</label>
                    <input type="time" value={formData.startTime} 
                           onChange={e => setFormData({...formData, startTime: e.target.value})}
                           className="w-full p-3 bg-gray-50 border rounded-xl" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">End Time</label>
                    <input type="time" value={formData.endTime} 
                           onChange={e => setFormData({...formData, endTime: e.target.value})}
                           className="w-full p-3 bg-gray-50 border rounded-xl" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase">Teacher</label>
                  <select 
                    value={formData.teacherId} 
                    onChange={e => setFormData({...formData, teacherId: e.target.value})}
                    className="w-full p-3 bg-gray-50 border rounded-xl outline-none"
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
                  </select>
                </div>
                <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold mt-4">
                  Schedule Class
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
