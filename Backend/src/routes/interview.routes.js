const { Router } = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { requireDemoRegion } = require("../middlewares/demo-access")
const rateLimit = require("../middlewares/rate-limit")
const controller = require("../controllers/interview.controller")

const interviewRouter = Router()
const accountLimit = rateLimit({ limit: 8, windowMs: 3_600_000, key: req => req.user.id })
const globalLimit = rateLimit({ limit: 20, windowMs: 60_000, key: () => "gemini" })

interviewRouter.use(authUser)
interviewRouter.get("/scenarios", controller.getScenariosController)
interviewRouter.get("/", controller.getAllInterviewReportsController)
interviewRouter.get("/report/:interviewId", controller.getInterviewReportByIdController)
interviewRouter.post("/", requireDemoRegion, accountLimit, globalLimit, controller.generateInterViewReportController)
interviewRouter.post("/resume/pdf/:interviewReportId", requireDemoRegion, accountLimit, globalLimit, controller.generateResumePdfController)

module.exports = interviewRouter
