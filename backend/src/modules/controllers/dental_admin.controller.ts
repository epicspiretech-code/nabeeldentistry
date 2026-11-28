import { Request, Response } from 'express'
import mongoose from 'mongoose'

function getDb() {
  const db = mongoose.connection?.db
  if (!db) throw new Error('Database is not connected')
  return db
}

async function listDataCollections() {
  const db = getDb()
  const infos = await db.listCollections().toArray()
  return infos
    .filter((c: any) => c.type !== 'view')
    .map((c: any) => String(c.name))
    .filter((name: string) => !name.startsWith('system.'))
    .sort()
}

/**
 * GET /hospital/admin/export-all
 * Dumps every document of every collection into a single JSON payload.
 */
export async function exportAll(_req: Request, res: Response) {
  try {
    const db = getDb()
    const names = await listDataCollections()

    const collections: Record<string, any[]> = {}
    let totalDocuments = 0
    for (const name of names) {
      const docs = await db.collection(name).find({}).toArray()
      collections[name] = docs
      totalDocuments += docs.length
    }

    res.json({
      _meta: {
        ts: new Date().toISOString(),
        db: db.databaseName,
        version: 1,
        collectionCount: names.length,
        totalDocuments,
      },
      collections,
    })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to export data' })
  }
}

/**
 * POST /hospital/admin/restore-all
 * Replaces the contents of each collection present in the backup payload.
 */
export async function restoreAll(req: Request, res: Response) {
  try {
    const db = getDb()
    const body: any = req.body || {}
    const collections: Record<string, any[]> = body.collections || {}

    if (!collections || typeof collections !== 'object' || Array.isArray(collections)) {
      return res.status(400).json({ error: 'Invalid backup file: missing "collections" object' })
    }

    const restored: Record<string, number> = {}

    for (const [name, docsRaw] of Object.entries(collections)) {
      if (!name || name.startsWith('system.')) continue

      const docs = Array.isArray(docsRaw) ? docsRaw : []
      const coll = db.collection(name)
      await coll.deleteMany({})

      if (docs.length) {
        const prepared = docs.map((d: any) => {
          const doc: any = { ...d }
          // Re-hydrate the _id as an ObjectId when it is a valid 24-hex string
          if (typeof doc._id === 'string' && mongoose.Types.ObjectId.isValid(doc._id)) {
            doc._id = new mongoose.Types.ObjectId(doc._id)
          } else if (doc._id && typeof doc._id === 'object' && typeof doc._id.$oid === 'string') {
            doc._id = new mongoose.Types.ObjectId(doc._id.$oid)
          }
          return doc
        })
        await coll.insertMany(prepared, { ordered: false })
      }
      restored[name] = docs.length
    }

    res.json({ ok: true, restored })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to restore data' })
  }
}

/**
 * DELETE /hospital/admin/purge-all
 * Empties every collection in the database.
 */
export async function purgeAll(_req: Request, res: Response) {
  try {
    const db = getDb()
    const names = await listDataCollections()

    const purged: Record<string, number> = {}

    for (const name of names) {
      const result = await db.collection(name).deleteMany({})
      purged[name] = Number(result?.deletedCount || 0)
    }

    res.json({ ok: true, purged })
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Failed to purge data' })
  }
}
