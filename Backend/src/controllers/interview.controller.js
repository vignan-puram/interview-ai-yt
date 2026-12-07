const { isValidObjectId } = require("mongoose")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const reports = require("../models/interviewReport.model")
const { scenarios, findScenario } = require("../config/demo-scenarios")

function getScenariosController(_req, res) {
    res.json({ scenarios: Object.entries(scenarios).map(([id, scenario]) => ({ id, ...scenario })) })
}

async function generateInterViewReportController(req, res) {
    const { scenarioId, adult } = req.body ?? {}
    const scenario = findScenario(scenarioId)
    if (!scenario || adult !== true) {
        return res.status(400).json({ message: "Choose a demo scenario and confirm you are 18 or older." })
    }
    const result = await generateInterviewReport(scenario)
    const interviewReport = await reports.create({
        ...result,
        title: scenario.title,
        scenarioId,
        user: req.user.id,
        resume: scenario.resume,
        jobDescription: scenario.jobDescription
    })
    res.status(201).json({ interviewReport })
}

async function findOwnedReport(id, user) {
    return isValidObjectId(id) ? reports.findOne({ _id: id, user }) : null
}

async function getInterviewReportByIdController(req, res) {
    const interviewReport = await findOwnedReport(req.params.interviewId, req.user.id)
    if (!interviewReport) return res.status(404).json({ message: "Interview report not found." })
    res.json({ interviewReport })
}

async function getAllInterviewReportsController(req, res) {
    const interviewReports = await reports.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("title matchScore createdAt")
    res.json({ interviewReports })
}

async function generateResumePdfController(req, res) {
    const { interviewReportId } = req.params
    const interviewReport = await findOwnedReport(interviewReportId, req.user.id)
    if (!interviewReport) return res.status(404).json({ message: "Interview report not found." })
    const scenario = findScenario(interviewReport.scenarioId)
    if (!scenario) return res.status(422).json({ message: "PDF export is available for fictional demo reports." })

    const pdfBuffer = await generateResumePdf(scenario)
    res.type("pdf").attachment(`resume_${interviewReportId}.pdf`).send(pdfBuffer)
}

module.exports = {
    getScenariosController,
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
}
