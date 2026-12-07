const express = require("express")
const cookieParser = require("cookie-parser")
const path = require("node:path")
const mongoose = require("mongoose")
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")

const app = express()
const production = process.env.NODE_ENV === "production"
app.disable("x-powered-by")
if (production) app.set("trust proxy", 1)

app.get("/healthz", (_req, res) => {
    const ready = mongoose.connection.readyState === 1
    res.status(ready ? 200 : 503).json({ ready })
})

app.use("/api", (req, res, next) => {
    res.set({
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY"
    })
    if (production && req.method === "POST" && req.get("origin") !== process.env.APP_ORIGIN) {
        return res.status(403).json({ message: "Request origin is not allowed." })
    }
    next()
})
app.use("/api", express.json({ limit: "8kb" }), cookieParser())
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)
app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }))

if (production) {
    const frontend = path.resolve(__dirname, "../../Frontend/dist")
    app.use(express.static(frontend))
    app.get("/{*path}", (_req, res) => res.sendFile(path.join(frontend, "index.html")))
}

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error)
    if (error.type === "entity.too.large") return res.status(413).json({ message: "Request is too large." })
    if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request." })
    if (error.code === 11000) return res.status(409).json({ message: "That email or username is already registered." })
    if (error.status === 429 || error.status === 503 || error.status === 504) {
        return res.status(503).json({ message: "Gemini is temporarily unavailable. Please try again later." })
    }
    console.error("Request failed:", error.name, error.code ?? error.status)
    res.status(500).json({ message: "The request could not be completed. Please try again." })
})

module.exports = app
