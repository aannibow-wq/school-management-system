/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Plus, Save, User, X } from 'lucide-react';
import { getClasses, getStudents, addResult, getResults } from '../lib/schoolService';
import { Class, Student, Result } from '../types';
import { cn } from '../lib/utils';

export default function Results() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    studentId: '',
    marks: '',
    totalMarks: '100',
    subject: 'General Studies', // MVP Scope: Record marks for one subject
  });

  const loadData = async () => {
    setLoading(true);
    const [c, s, r] = await Promise.all([getClasses(), getStudents(), getResults()]);
    setClasses(c || []);
    setStudents(s || []);
    setResults(r || []);
    if (c && c.length > 0 && !selectedClassId) setSelectedClassId(c[0].id);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addResult({
      studentId: formData.studentId,
      classId: selectedClassId,
      marks: Number(formData.marks),
      totalMarks: Number(formData.totalMarks),
      subject: formData.subject,
      date: new Date().toISOString().split('T')[0]
    });
    setModalOpen(false);
    setFormData({ ...formData, studentId: '', marks: '' });
    loadData();
  };

  const classStudents = students.filter(s => s.classId === selectedClassId);
  const activeStudentsInClass = classStudents.filter(s => !results.some(r => r.studentId === s.id && r.classId === selectedClassId));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm flex gap-1">
          {classes.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className={cn(
                "px-5 py-2 rounded-xl text-sm font-semibold transition-all",
                selectedClassId === c.id 
                  ? "bg-black text-white shadow-lg" 
                  : "text-gray-500 hover:bg-gray-100"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-xl font-medium hover:bg-gray-800 transition-colors"
        >
          <Plus size={20} />
          Record Mark
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="py-12 text-center text-gray-400">Loading results...</div>
        ) : results.filter(r => r.classId === selectedClassId).length === 0 ? (
          <div className="py-12 text-center text-gray-400">No results recorded for this class yet</div>
        ) : (
          results.filter(r => r.classId === selectedClassId).map((result, i) => {
            const student = students.find(s => s.id === result.studentId);
            const percentage = (result.marks / result.totalMarks) * 100;
            const getColor = (p: number) => {
               if (p >= 80) return 'text-green-600 bg-green-50 border-green-100';
               if (p >= 50) return 'text-blue-600 bg-blue-50 border-blue-100';
               return 'text-red-600 bg-red-50 border-red-100';
            };

            return (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                    <User className="text-gray-400" size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{student?.name || 'Unknown Student'}</h4>
                    <p className="text-sm text-gray-500">{result.subject} • {result.date}</p>
                  </div>
                </div>
                
                <div className={cn("px-6 py-2 rounded-2xl border font-bold text-lg", getColor(percentage))}>
                  {result.marks} / {result.totalMarks}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold">Record Results</h3>
                <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Student</label>
                  <select 
                    required
                    value={formData.studentId}
                    onChange={(e) => setFormData({...formData, studentId: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                  >
                    <option value="">Select Student</option>
                    {activeStudentsInClass.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Marks</label>
                    <input 
                      required
                      type="number"
                      value={formData.marks}
                      onChange={(e) => setFormData({...formData, marks: e.target.value})}
                      placeholder="85"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Total</label>
                    <input 
                      required
                      type="number"
                      value={formData.totalMarks}
                      onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
                      placeholder="100"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                  >
                    <Save size={20} />
                    Save Result
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
