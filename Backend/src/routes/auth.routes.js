const { Router } = require("express")
const controller = require("../controllers/auth.controller")
const { authUser } = require("../middlewares/auth.middleware")
const rateLimit = require("../middlewares/rate-limit")

const authRouter = Router()
const authLimit = rateLimit({ limit: 18, windowMs: 15 * 60_000 })
authRouter.post("/register", authLimit, controller.registerUserController)
authRouter.post("/login", authLimit, controller.loginUserController)
authRouter.post("/logout", controller.logoutUserController)
authRouter.get("/get-me", authUser, controller.getMeController)

module.exports = authRouter
