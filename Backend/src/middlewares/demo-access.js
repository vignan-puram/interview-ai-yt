const { readFileSync } = require("node:fs")
const { BlockList, isIP } = require("node:net")
const path = require("node:path")

const production = process.env.NODE_ENV === "production"
const india = new BlockList()

if (production) {
    for (const family of ["ipv4", "ipv6"]) {
        const filename = path.join(__dirname, "../config", `india-${family}.txt`)
        for (const entry of readFileSync(filename, "utf8").trim().split(/\s+/)) {
            const [address, prefix] = entry.split("/")
            india.addSubnet(address, Number(prefix), family)
        }
    }
}

function requireDemoRegion(req, res, next) {
    const ip = req.ip?.replace(/^::ffff:(?=\d)/, "")
    const family = isIP(ip ?? "")
    if (production && (!family || !india.check(ip, family === 4 ? "ipv4" : "ipv6"))) {
        return res.status(403).json({ message: "The Gemini demo is available to adults connecting from India." })
    }
    next()
}

module.exports = { requireDemoRegion }
