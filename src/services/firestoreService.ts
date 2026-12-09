import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, isFirebaseConfigured, storage } from '../lib/firebase'

export const COLLECTIONS = {
  users: 'users',
  lostItems: 'lostItems',
  foundItems: 'foundItems',
  matches: 'matches',
  verificationRequests: 'verificationRequests',
  notifications: 'notifications',
  recoveryRequests: 'recoveryRequests',
  agentLogs: 'agentLogs',
  adminActions: 'adminActions',
} as const

export async function createRecord<T extends DocumentData>(
  collectionName: keyof typeof COLLECTIONS,
  data: T,
): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firestore is not configured.')
  }
  const now = new Date().toISOString()
  const docRef = await addDoc(collection(db, COLLECTIONS[collectionName]), {
    ...data,
    createdAt: now,
    updatedAt: now,
  })
  return docRef.id
}

export async function updateRecord(
  collectionName: keyof typeof COLLECTIONS,
  id: string,
  patch: Record<string, unknown>,
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firestore is not configured.')
  }
  await updateDoc(doc(db, COLLECTIONS[collectionName], id), {
    ...patch,
    updatedAt: new Date().toISOString(),
  })
}

export async function listRecords<T>(collectionName: keyof typeof COLLECTIONS): Promise<(T & { id: string })[]> {
  if (!isFirebaseConfigured || !db) {
    return []
  }
  const q = query(collection(db, COLLECTIONS[collectionName]), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }))
}

export async function uploadReportImage(userId: string, file: File): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured.')
  }
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
  const storageRef = ref(storage, `reports/${userId}/${safeName}`)
  await uploadBytes(storageRef, file)
  return getDownloadURL(storageRef)
}
