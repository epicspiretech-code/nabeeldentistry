import app from './app'
import { connectDB } from './config/db'
import { env } from './config/env'

process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION] Backend process continuing. Error:', err)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('[UNHANDLED REJECTION] Backend process continuing. Reason:', reason)
})

async function main(){
  // Start server FIRST so health endpoint is available immediately
  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`)
  })

  // Do initialization in background - don't block server startup
  ;(async () => {
    try {
      await connectDB()
      console.log('[backend] Initialization complete')

    } catch (err) {
      console.error('[backend] Initialization error:', err)
    }
  })()
}

main().catch(err => {
  console.error('Failed to start server', err)
  process.exit(1)
})
