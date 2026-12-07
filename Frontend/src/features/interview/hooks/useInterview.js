import { useEffect, useState } from "react"
import { useParams } from "react-router"
import { getInterviewReportById, generateResumePdf } from "../services/interview.api"

export function useInterview() {
    const { interviewId } = useParams()
    const [result, setResult] = useState(null)
    const [downloadError, setDownloadError] = useState("")
    const [downloading, setDownloading] = useState(false)

    useEffect(() => {
        let active = true
        getInterviewReportById(interviewId).then(report => {
            if (active) setResult({ id: interviewId, report })
        }).catch(error => {
            if (active) setResult({ id: interviewId, error: error.response?.data?.message || "Could not load the report." })
        })
        return () => { active = false }
    }, [interviewId])

    async function getResumePdf() {
        setDownloadError("")
        setDownloading(true)
        try {
            const blob = await generateResumePdf(interviewId)
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = `resume_${interviewId}.pdf`
            document.body.append(link)
            link.click()
            link.remove()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        } catch (error) {
            setDownloadError(error.message)
        } finally {
            setDownloading(false)
        }
    }

    const current = result?.id === interviewId ? result : null
    return { report: current?.report, error: current?.error, loading: !current, getResumePdf, downloadError, downloading }
}
