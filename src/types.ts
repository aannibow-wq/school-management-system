/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'teacher' | 'student';
}

export interface Student {
  id: string;
  name: string;
  studentId: string;
  classId: string;
  email: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  createdAt: string;
}

export interface Class {
  id: string;
  name: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'absent';
  recordedBy: string;
}

export interface Result {
  id: string;
  studentId: string;
  classId: string;
  marks: number;
  totalMarks: number;
  subject: string;
  date: string;
}

export interface Fee {
  id: string;
  studentId: string;
  amount: number;
  type: 'tuition' | 'library' | 'exam' | 'other';
  status: 'paid' | 'pending' | 'overdue';
  date: string;
}

export interface Timetable {
  id: string;
  classId: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  subject: string;
  startTime: string;
  endTime: string;
  teacherId?: string;
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  target: 'all' | 'teachers' | 'students';
  createdAt: string;
  senderId: string;
}
