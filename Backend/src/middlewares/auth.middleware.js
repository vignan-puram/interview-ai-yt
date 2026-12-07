const jwt = require("jsonwebtoken")
const { isValidObjectId } = require("mongoose")
const blacklist = require("../models/blacklist.model")

async function authUser(req, res, next) {
    const token = req.cookies.token
    let decoded
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) throw error
        return res.status(401).json({ message: "Sign in to continue." })
    }
    if (!isValidObjectId(decoded.id) || await blacklist.exists({ token })) {
        return res.status(401).json({ message: "Sign in to continue." })
    }
    req.user = decoded
    next()
}

module.exports = { authUser }
