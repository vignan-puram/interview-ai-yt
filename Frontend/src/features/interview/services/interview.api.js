import axios from "axios"

const api = axios.create({ withCredentials: true, timeout: 100_000 })
const endpoint = "/api/interview"

export async function getScenarios() {
    return (await api.get(`${endpoint}/scenarios`)).data.scenarios
}

export async function generateInterviewReport(scenarioId, adult) {
    return (await api.post(endpoint, { scenarioId, adult })).data.interviewReport
}

export async function getInterviewReportById(interviewId) {
    return (await api.get(`${endpoint}/report/${interviewId}`)).data.interviewReport
}

export async function getAllInterviewReports() {
    return (await api.get(endpoint)).data.interviewReports
}

export async function generateResumePdf(interviewReportId) {
    try {
        return (await api.post(`${endpoint}/resume/pdf/${interviewReportId}`, null, { responseType: "blob" })).data
    } catch (error) {
        const data = error.response?.data
        const details = data instanceof Blob ? await data.text().then(JSON.parse).catch(() => null) : null
        throw new Error(details?.message || "Could not download the résumé. Please try again.")
    }
}
