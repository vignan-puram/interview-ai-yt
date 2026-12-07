import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../auth/hooks/useAuth'
import { generateInterviewReport, getAllInterviewReports, getScenarios } from '../services/interview.api'
import '../style/home.scss'

export default function Home() {
    const navigate = useNavigate()
    const { handleLogout } = useAuth()
    const [scenarios, setScenarios] = useState([])
    const [reports, setReports] = useState([])
    const [scenarioId, setScenarioId] = useState('')
    const [adult, setAdult] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const scenario = scenarios.find(item => item.id === scenarioId)

    useEffect(() => {
        let active = true
        Promise.all([getScenarios(), getAllInterviewReports()]).then(([scenarios, reports]) => {
            if (!active) return
            setScenarios(scenarios)
            setScenarioId(scenarios[0]?.id ?? '')
            setReports(reports)
        }).catch(error => {
            if (active) setError(error.response?.data?.message || 'Could not load the demo. Refresh to retry.')
        })
        return () => { active = false }
    }, [])

    async function generate(event) {
        event.preventDefault()
        setError('')
        setBusy(true)
        try {
            const report = await generateInterviewReport(scenarioId, adult)
            navigate(`/interview/${report._id}`)
        } catch (error) {
            setError(error.response?.data?.message || 'Could not generate the report. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    async function signOut() {
        try {
            await handleLogout()
            navigate('/login')
        } catch {
            setError('Could not sign out. Please try again.')
        }
    }

    return (
        <div className='home-page'>
            <header className='page-header'>
                <button className='button' onClick={signOut}>Sign out</button>
                <h1>Build a sample <span className='highlight'>Interview Plan</span></h1>
                <p>Choose a fictional candidate to try Gemini-generated interview questions, a study plan and a sample résumé PDF.</p>
            </header>
            <form className='interview-card' onSubmit={generate}>
                <div className='interview-card__body'>
                    <section className='panel panel--left'>
                        <label className='section-label' htmlFor='scenario'>Target role</label>
                        <select className='demo-select' id='scenario' value={scenarioId} onChange={event => setScenarioId(event.target.value)} required>
                            {scenarios.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
                        </select>
                        <p>{scenario?.jobDescription}</p>
                    </section>
                    <section className='panel panel--right'>
                        <h2>{scenario?.candidate || 'Sample candidate'}</h2>
                        <p>{scenario?.resume}</p>
                        <label><input type='checkbox' checked={adult} onChange={event => setAdult(event.target.checked)} required /> I am 18 or older.</label>
                    </section>
                </div>
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI generation is available from India.</span>
                    <button className='generate-btn' disabled={!scenario || !adult || busy}>
                        {busy ? 'Generating…' : 'Generate interview plan'}
                    </button>
                </div>
            </form>
            {error && <p role='alert'>{error}</p>}
            {reports.length > 0 && (
                <section className='recent-reports'>
                    <h2>My recent interview plans</h2>
                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li className='report-item' key={report._id}>
                                <h3><Link to={`/interview/${report._id}`}>{report.title}</Link></h3>
                                <p className='report-meta'>{new Date(report.createdAt).toLocaleDateString()}</p>
                                <p className='match-score'>Match score {report.matchScore}%</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <footer className='page-footer'>
                <a href='https://github.com/ankurdotio/interview-ai-yt'>Original project by Ankur Prajapati</a>
            </footer>
        </div>
    )
}
