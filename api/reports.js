import { Redis } from "@upstash/redis"

// Vercel stores these secrets for us. They are never in the code.
const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN
})

export default async function handler(req, res) {
  // POST: save a report sent from the app
  if (req.method === "POST") {
    const { photo, synced, ...report } = req.body

    // photos are large base64 strings, so store a flag instead of the image
    const stored = {
      ...report,
      hasPhoto: Boolean(photo),
      receivedAt: new Date().toISOString()
    }

    // unique key so re-syncing the same report doesn't create a duplicate
    const key = `${report.createdAt}-${report.id}`
    await redis.hset("reports", { [key]: stored })

    return res.status(201).json({ saved: true, key })
  }

  // GET: list every report stored on the server
  if (req.method === "GET") {
    const all = await redis.hgetall("reports")
    return res.status(200).json(Object.values(all ?? {}))
  }

  return res.status(405).json({ error: "Method not allowed" })
}