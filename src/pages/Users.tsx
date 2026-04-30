/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, User, Mail, Search } from 'lucide-react';
import { getUsers } from '../lib/schoolService';
import { User as AppUser } from '../types';
import { cn } from '../lib/utils';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Users() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    const data = await getUsers();
    setUsers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (uid: string, newRole: AppUser['role']) => {
    try {
      await updateDoc(doc(db, 'users', uid), { role: newRole });
      loadData();
    } catch (e) {
      console.error(e);
      alert('Failed to update role. Permission denied.');
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        <p className="text-sm text-gray-400">Total {users.length} Users</p>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={3} className="px-6 py-12 text-center text-gray-400">Loading system users...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan={3} className="px-6 py-12 text-center text-gray-400">No users matched your search</td></tr>
            ) : (
              filteredUsers.map((u) => (
                <tr key={u.uid} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName}`} 
                        alt="" className="w-10 h-10 rounded-full border border-gray-100" 
                      />
                      <div>
                        <p className="font-bold text-gray-900">{u.displayName}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                      u.role === 'admin' ? "bg-red-50 text-red-600" :
                      u.role === 'teacher' ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-600"
                    )}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <select 
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.uid, e.target.value as AppUser['role'])}
                      className="text-xs font-semibold bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg outline-none focus:ring-1 focus:ring-black"
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
