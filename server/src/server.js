import 'dotenv/config'
import app from './app.js'
import connectDatabase from './config/db.js'

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Add it to server/.env before starting the server.')
  }

  await connectDatabase()
  const port = Number(process.env.PORT) || 5000
  app.listen(port, () => {
    console.log(`JobTrack API listening on port ${port}.`)
  })
}

startServer().catch((error) => {
  console.error(`Unable to start JobTrack API: ${error.message}`)
  process.exitCode = 1
})