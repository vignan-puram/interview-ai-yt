const fs = require("node:fs/promises")

async function main() {
    for (const [family, directory] of [
        ["ipv4", "ipblocks/data/aggregated"],
        ["ipv6", "ipv6/ipaddresses/aggregated"]
    ]) {
        const response = await fetch(`https://www.ipdeny.com/${directory}/in-aggregated.zone`, {
            signal: AbortSignal.timeout(30_000)
        })
        if (!response.ok) throw new Error(`Country data request failed for ${family}`)
        await fs.writeFile(`src/config/india-${family}.txt`, await response.text())
    }
}

main().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
