export default function handler(req, res) {
  if (req.method === "POST") {
    return res.status(200).json({ received: req.body })
  }

  res.status(200).json({ message: "Road Report server is working" })
}