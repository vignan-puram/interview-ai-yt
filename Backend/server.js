require("dotenv").config()

async function start() {
    if (!process.env.MONGO_URI || !process.env.GOOGLE_GENAI_API_KEY || (process.env.JWT_SECRET?.length ?? 0) < 32) {
        throw new Error("Set MONGO_URI, GOOGLE_GENAI_API_KEY and a JWT_SECRET of at least 32 characters")
    }
    if (process.env.NODE_ENV === "production" && !/^https:\/\/[^/]+$/.test(process.env.APP_ORIGIN ?? "")) {
        throw new Error("APP_ORIGIN must be the exact production HTTPS origin")
    }
    const app = require("./src/app")
    await require("./src/config/database")()
    const port = Number(process.env.PORT || 3000)
    app.listen(port, "0.0.0.0", () => console.log(`Listening on port ${port}`))
}

start().catch(error => {
    console.error("Startup failed:", error.message.startsWith("Set ") || error.message.startsWith("APP_ORIGIN") ? error.message : error.name)
    process.exitCode = 1
})
