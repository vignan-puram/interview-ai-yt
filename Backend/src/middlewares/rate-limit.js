function rateLimit({ limit, windowMs, key = req => req.ip }) {
    const entries = new Map()
    const cleanup = setInterval(() => {
        for (const [id, entry] of entries) {
            if (entry.expires <= Date.now()) entries.delete(id)
        }
    }, 60_000)
    cleanup.unref()

    return (req, res, next) => {
        const id = key(req)
        const now = Date.now()
        let entry = entries.get(id)
        if (!entry || entry.expires <= now) {
            entry = { count: 0, expires: now + windowMs }
            entries.set(id, entry)
        }
        if (entry.count >= limit) {
            res.set("Retry-After", String(Math.ceil((entry.expires - now) / 1000)))
            return res.status(429).json({ message: "Demo limit reached. Try again later." })
        }
        entry.count++
        next()
    }
}

module.exports = rateLimit
