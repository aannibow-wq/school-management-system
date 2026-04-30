/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db, auth } from './firebase';
import { Student, Teacher, Class, Attendance, Result, Fee, Timetable, Notification, User } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User Operations (Manage Roles)
export const getUsers = async () => {
  const path = 'users';
  try {
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as User[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const getUser = async (uid: string) => {
  const path = `users/${uid}`;
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { uid: userDoc.id, ...userDoc.data() } as User;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const syncUser = async (user: FirebaseUser) => {
  const path = `users/${user.uid}`;
  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (!userDoc.exists()) {
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: 'student', // Default role for new signups unless admin changes it
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

// ... existing operations ... (I will use multi_edit_file next to be cleaner if needed, but I'll write the rest below in this block and hope it matches)

// Fee Operations
export const getFees = async (studentId?: string) => {
  const path = 'fees';
  try {
    let q = query(collection(db, path), orderBy('date', 'desc'));
    if (studentId) q = query(q, where('studentId', '==', studentId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Fee[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addFeeRecord = async (data: Omit<Fee, 'id'>) => {
  const path = 'fees';
  try {
    const docRef = await addDoc(collection(db, path), data);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Timetable Operations
export const getTimetables = async (classId?: string) => {
  const path = 'timetables';
  try {
    let q = query(collection(db, path));
    if (classId) q = query(q, where('classId', '==', classId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Timetable[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addTimetableEntry = async (data: Omit<Timetable, 'id'>) => {
  const path = 'timetables';
  try {
    const docRef = await addDoc(collection(db, path), data);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Notification Operations
export const getNotifications = async () => {
  const path = 'notifications';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Notification[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addNotification = async (data: Omit<Notification, 'id' | 'createdAt' | 'senderId'>) => {
  const path = 'notifications';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...data,
      createdAt: new Date().toISOString(),
      senderId: auth.currentUser?.uid
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Student Operations
export const getStudents = async () => {
  const path = 'students';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addStudent = async (data: Omit<Student, 'id' | 'createdAt'>) => {
  const path = 'students';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...data,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateStudent = async (id: string, data: Partial<Student>) => {
  const path = `students/${id}`;
  try {
    await updateDoc(doc(db, 'students', id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteStudent = async (id: string) => {
  const path = `students/${id}`;
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Teacher Operations
export const getTeachers = async () => {
  const path = 'teachers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Teacher[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addTeacher = async (data: Omit<Teacher, 'id' | 'createdAt'>) => {
  const path = 'teachers';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...data,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Class Operations
export const getClasses = async () => {
  const path = 'classes';
  try {
    const q = query(collection(db, path), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Class[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const addClass = async (name: string) => {
  const path = 'classes';
  try {
    const docRef = await addDoc(collection(db, path), {
      name,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Attendance Operations
export const markAttendance = async (data: Omit<Attendance, 'id'>) => {
  const path = 'attendance';
  try {
    const docRef = await addDoc(collection(db, path), data);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getAttendance = async (classId?: string, date?: string) => {
  const path = 'attendance';
  try {
    let q = query(collection(db, path), orderBy('date', 'desc'));
    if (classId) q = query(q, where('classId', '==', classId));
    if (date) q = query(q, where('date', '==', date));
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Attendance[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

// Results Operations
export const addResult = async (data: Omit<Result, 'id'>) => {
  const path = 'results';
  try {
    const docRef = await addDoc(collection(db, path), data);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getResults = async (classId?: string) => {
  const path = 'results';
  try {
    let q = query(collection(db, path), orderBy('date', 'desc'));
    if (classId) q = query(q, where('classId', '==', classId));
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Result[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};
