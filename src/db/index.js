import { openDB } from 'idb'

const DB_NAME = 'PharmacyDB'
const DB_VERSION = 2
const STORES = ['medicines', 'sellers', 'clients', 'invoices']

let dbPromise = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, _newVersion, transaction) {
        STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' })
          }
        })
        // v2: clear old US seed data so Indian data re-seeds
        if (oldVersion < 2) {
          ;['sellers', 'clients'].forEach((storeName) => {
            if (db.objectStoreNames.contains(storeName)) {
              transaction.objectStore(storeName).clear()
            }
          })
        }
      },
    })
  }
  return dbPromise
}

export async function dbGetAll(storeName) {
  const db = await getDB()
  return db.getAll(storeName)
}

export async function dbGet(storeName, id) {
  const db = await getDB()
  return db.get(storeName, id)
}

export async function dbPut(storeName, item) {
  const db = await getDB()
  await db.put(storeName, item)
  return item
}

export async function dbDelete(storeName, id) {
  const db = await getDB()
  await db.delete(storeName, id)
  return id
}

export async function dbClear(storeName) {
  const db = await getDB()
  await db.clear(storeName)
}

export async function dbBulkPut(storeName, items) {
  const db = await getDB()
  const tx = db.transaction(storeName, 'readwrite')
  await Promise.all([
    ...items.map((item) => tx.store.put(item)),
    tx.done,
  ])
}
