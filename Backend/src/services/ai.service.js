const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })
const model = "gemini-3.1-flash-lite"

const question = z.object({ question: z.string().min(1), intention: z.string().min(1), answer: z.string().min(1) })
const reportSchema = z.object({
    matchScore: z.number().min(0).max(100),
    technicalQuestions: z.array(question).min(1),
    behavioralQuestions: z.array(question).min(1),
    skillGaps: z.array(z.object({ skill: z.string(), severity: z.enum(["low", "medium", "high"]) })),
    preparationPlan: z.array(z.object({ day: z.number().int().positive(), focus: z.string().min(1), tasks: z.array(z.string()).min(1) })).min(1)
})
const resumeSchema = z.object({
    summary: z.string().min(1).max(800),
    skills: z.array(z.string().min(1).max(80)).min(1).max(12),
    highlights: z.array(z.string().min(1).max(300)).min(1).max(8)
})

async function generateStructured(instructions, scenario, schema) {
    const response = await ai.models.generateContent({
        model,
        contents: `${instructions}\nFictional scenario: ${JSON.stringify(scenario)}`,
        config: {
            httpOptions: { timeout: 40_000 },
            responseMimeType: "application/json",
            responseJsonSchema: zodToJsonSchema(schema, { $refStrategy: "none" })
        }
    })
    return schema.parse(JSON.parse(response.text))
}

function generateInterviewReport(scenario) {
    return generateStructured(
        "Write an interview preparation report for this fictional candidate. Give a 0–100 match score, four technical and three behavioral questions with intent and sample answers, skill gaps, and a three-day preparation plan.",
        scenario,
        reportSchema
    )
}

function escapeHtml(text) {
    return text.replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character])
}

function resumeHtml(scenario, resume) {
    return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Sample résumé</title>
    <style>body{font:11pt/1.5 Arial,sans-serif;color:#19212e}h1{font-size:24pt;margin:0}h2{font-size:13pt;border-bottom:1px solid #ccc}small{color:#555}</style>
    <small>Fictional sample résumé</small><h1>${escapeHtml(scenario.candidate)}</h1>
    <p>${escapeHtml(scenario.title)}</p><h2>Summary</h2><p>${escapeHtml(resume.summary)}</p>
    <h2>Skills</h2><p>${resume.skills.map(escapeHtml).join(", ")}</p>
    <h2>Experience highlights</h2><ul>${resume.highlights.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul></html>`
}

let rendering = false

async function generateResumePdf(scenario) {
    if (rendering) throw Object.assign(new Error("PDF generation busy"), { status: 503 })
    rendering = true
    let browser
    try {
        const resume = await generateStructured(
            "Summarize the fictional candidate for a résumé tailored to the role. Use only experience and skills present in the profile. Do not invent credentials or add contact information. Return concise plain text.",
            scenario,
            resumeSchema
        )
        browser = await puppeteer.launch({
            args: process.env.NODE_ENV === "production" ? ["--no-sandbox", "--disable-dev-shm-usage"] : [],
            timeout: 15_000
        })
        const page = await browser.newPage()
        await page.setJavaScriptEnabled(false)
        await page.setOfflineMode(true)
        await page.setContent(resumeHtml(scenario, resume), { waitUntil: "load", timeout: 10_000 })
        return Buffer.from(await page.pdf({
            format: "A4",
            margin: { top: "18mm", right: "17mm", bottom: "18mm", left: "17mm" },
            timeout: 15_000
        }))
    } finally {
        try { await browser?.close() } finally { rendering = false }
    }
}

module.exports = { generateInterviewReport, generateResumePdf }
