/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Filter, CheckCircle2, XCircle } from 'lucide-react';
import { getClasses, getStudents, markAttendance, getAttendance } from '../lib/schoolService';
import { Class, Student, Attendance as AttendanceType } from '../types';
import { cn } from '../lib/utils';
import { auth } from '../lib/firebase';

export default function Attendance() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadInitialData = async () => {
    const [c, s] = await Promise.all([getClasses(), getStudents()]);
    setClasses(c || []);
    setStudents(s || []);
    if (c && c.length > 0) setSelectedClassId(c[0].id);
    setLoading(false);
  };

  const loadAttendance = async () => {
    if (!selectedClassId || !selectedDate) return;
    const records = await getAttendance(selectedClassId, selectedDate);
    setAttendanceRecords(records || []);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [selectedClassId, selectedDate]);

  const handleToggleAttendance = async (studentId: string, currentStatus?: 'present' | 'absent') => {
    setSaving(true);
    const newStatus = currentStatus === 'present' ? 'absent' : 'present';
    
    await markAttendance({
      studentId,
      classId: selectedClassId,
      date: selectedDate,
      status: newStatus,
      recordedBy: auth.currentUser?.uid || 'unknown'
    });
    
    await loadAttendance();
    setSaving(false);
  };

  const classStudents = students.filter(s => s.classId === selectedClassId);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Filter size={14} />
            Filter by Class
          </label>
          <select 
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Calendar size={14} />
            Select Date
          </label>
          <input 
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-lg">Mark Attendance</h3>
          <p className="text-sm text-gray-500">{classStudents.length} Students in this class</p>
        </div>
        
        <div className="divide-y divide-gray-100">
          {loading ? (
             <div className="p-12 text-center text-gray-400">Loading...</div>
          ) : classStudents.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No students assigned to this class</div>
          ) : (
            classStudents.map((student) => {
              const record = attendanceRecords.find(r => r.studentId === student.id);
              const isPresent = record?.status === 'present';
              const isAbsent = record?.status === 'absent';

              return (
                <div key={student.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                  <div>
                    <h4 className="font-bold text-gray-900">{student.name}</h4>
                    <p className="text-sm text-gray-500">{student.studentId}</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      disabled={saving}
                      onClick={() => handleToggleAttendance(student.id, record?.status)}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                        isPresent 
                          ? "bg-green-100 text-green-700 ring-2 ring-green-200" 
                          : "bg-gray-100 text-gray-500 hover:bg-green-50"
                      )}
                    >
                      <CheckCircle2 size={16} />
                      Present
                    </button>
                    <button
                      disabled={saving}
                      onClick={() => handleToggleAttendance(student.id, record?.status)}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                        isAbsent 
                          ? "bg-red-100 text-red-700 ring-2 ring-red-200" 
                          : "bg-gray-100 text-gray-500 hover:bg-red-50"
                      )}
                    >
                      <XCircle size={16} />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
