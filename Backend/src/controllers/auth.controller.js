const { randomUUID } = require("node:crypto")
const users = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const blacklist = require("../models/blacklist.model")

const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" }

function publicUser(user) {
    return { id: user._id, username: user.username, email: user.email }
}

function signIn(res, user, status) {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        algorithm: "HS256", expiresIn: "1d", jwtid: randomUUID()
    })
    res.cookie("token", token, { ...cookieOptions, maxAge: 86_400_000 })
    res.status(status).json({ user: publicUser(user) })
}

function parseCredentials(body) {
    const { email, password } = body ?? {}
    if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== "string" || !password || Buffer.byteLength(password) > 72) return null
    return { email: email.trim().toLowerCase(), password }
}

async function registerUserController(req, res) {
    const credentials = parseCredentials(req.body)
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : ""
    if (!credentials || credentials.password.length < 8 || !username || username.length > 50) {
        return res.status(400).json({ message: "Enter a username, valid email, and a password of at least 8 characters (72 bytes max)." })
    }
    const { email, password } = credentials
    if (await users.exists({ $or: [{ username }, { email }] })) {
        return res.status(409).json({ message: "That email or username is already registered." })
    }
    const user = await users.create({ username, email, password: await bcrypt.hash(password, 10) })
    signIn(res, user, 201)
}

async function loginUserController(req, res) {
    const credentials = parseCredentials(req.body)
    const submittedEmail = req.body?.email
    const user = credentials && await users.findOne({
        email: { $in: [credentials.email, submittedEmail.trim()] }
    })
    if (!user || !await bcrypt.compare(credentials.password, user.password)) {
        return res.status(401).json({ message: "Invalid email or password." })
    }
    signIn(res, user, 200)
}

async function logoutUserController(req, res) {
    const token = req.cookies.token
    let decoded
    if (token) {
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })
        } catch (error) {
            if (!(error instanceof jwt.JsonWebTokenError)) throw error
        }
    }
    if (decoded?.exp) {
        try {
            await blacklist.updateOne({ token }, { $setOnInsert: { expiresAt: new Date(decoded.exp * 1000) } }, { upsert: true })
        } catch (error) {
            if (error.code !== 11000) throw error
        }
    }
    res.clearCookie("token", cookieOptions).json({ message: "Signed out." })
}

async function getMeController(req, res) {
    const user = await users.findById(req.user.id)
    if (!user) return res.status(401).json({ message: "Sign in again." })
    res.json({ user: publicUser(user) })
}

module.exports = { registerUserController, loginUserController, logoutUserController, getMeController }
