/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, X, Send, Megaphone, Users, GraduationCap } from 'lucide-react';
import { getNotifications, addNotification } from '../lib/schoolService';
import { Notification } from '../types';
import { cn, formatDate } from '../lib/utils';

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    target: 'all' as Notification['target']
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getNotifications();
    setNotifications(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addNotification(formData);
    setModalOpen(false);
    setFormData({ title: '', content: '', target: 'all' });
    loadData();
  };

  const getIcon = (target: string) => {
    switch(target) {
      case 'teachers': return Users;
      case 'students': return GraduationCap;
      default: return Megaphone;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-black p-8 rounded-[40px] text-white overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">Announcements</h2>
          <p className="text-white/60">Broadcast important updates to your school community.</p>
        </div>
        <button 
          onClick={() => setModalOpen(true)}
          className="relative z-10 bg-white text-black px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
        >
          <Bell size={20} />
          Post Update
        </button>
        <Bell className="absolute -right-10 -bottom-10 text-white/5 w-64 h-64" />
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-gray-400">Loading announcements...</div>
        ) : notifications.length === 0 ? (
          <div className="py-24 text-center bg-white rounded-3xl border border-dashed border-gray-200">
            <Bell className="mx-auto text-gray-200 mb-4" size={48} />
            <p className="text-gray-400">No announcements yet</p>
          </div>
        ) : (
          notifications.map((notif, i) => {
            const Icon = getIcon(notif.target);
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex gap-6"
              >
                <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Icon className="text-gray-900" size={24} />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-lg",
                      notif.target === 'all' ? "bg-blue-50 text-blue-600" :
                      notif.target === 'teachers' ? "bg-purple-50 text-purple-600" : "bg-orange-50 text-orange-600"
                    )}>
                      Target: {notif.target}
                    </span>
                    <span className="text-xs text-gray-400">{formatDate(notif.createdAt)}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900">{notif.title}</h4>
                  <p className="text-gray-600 leading-relaxed">{notif.content}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">New Announcement</h3>
                  <p className="text-xs text-gray-500">Reach your staff or students instantly.</p>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Announcement Title</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Sports Day 2026" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Message Content</label>
                  <textarea required rows={4} value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})}
                    placeholder="Enter full details here..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Target Audience</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['all', 'teachers', 'students'].map(t => (
                      <button
                        key={t} type="button" onClick={() => setFormData({...formData, target: t as Notification['target']})}
                        className={cn(
                          "py-3 rounded-xl text-xs font-bold capitalize transition-all border",
                          formData.target === t ? "bg-black text-white border-black" : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-black/10">
                  <Send size={20} />
                  Broadcast Message
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
