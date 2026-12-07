const scenarios = {
    frontend: {
        title: "Frontend Engineer",
        candidate: "Avery Example",
        jobDescription: "Build accessible React interfaces with TypeScript, write component tests, and improve web performance.",
        resume: "Two years building React dashboards. Implemented responsive components and added accessibility checks. Comfortable with JavaScript and CSS. Limited experience with TypeScript, automated tests, and performance profiling."
    },
    backend: {
        title: "Backend Engineer",
        candidate: "Riley Example",
        jobDescription: "Develop Node.js APIs, model data in PostgreSQL, and operate reliable services with queues and observability.",
        resume: "Built Express APIs for a fictional inventory app. Added request validation, authentication, and MongoDB queries. Has used SQL for basic reporting. Has yet to operate queues or instrument production services."
    },
    electronics: {
        title: "Graduate Electronics Engineer",
        candidate: "Morgan Example",
        jobDescription: "Prototype embedded systems, read schematics, and troubleshoot sensor interfaces with a scope and logic analyzer.",
        resume: "Completed fictional coursework in analog circuits and digital systems. Built a microcontroller-based tachometer and tested it on a breadboard. Comfortable with ADCs and GPIO. Limited experience with PCB layout and logic analyzers."
    }
}

function findScenario(id) {
    return typeof id === "string" && Object.hasOwn(scenarios, id) ? scenarios[id] : null
}

module.exports = { scenarios, findScenario }
