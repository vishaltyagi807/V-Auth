/** Engraved line patterns, like those printed on banknotes. */

/** A small stable number from a string, so a service always gets the same artwork. */
function hash(text: string): number {
    let value = 2166136261
    for (const char of text.toLowerCase()) value = Math.imul(value ^ char.codePointAt(0)!, 16777619)
    // Final mix, so similar names still differ in the low bits.
    value = Math.imul(value ^ (value >>> 15), 2246822507)
    return (value ^ (value >>> 13)) >>> 0
}

/**
 * One strand of an engraved ring, centred on 0,0. Repeating it `strands` times, each turned by
 * 360 / (waves * strands) degrees, weaves the lattice.
 */
function ringStrand(inner: number, outer: number, waves: number): string {
    const middle = (inner + outer) / 2
    const reach = (outer - inner) / 2
    const steps = waves * 16
    let path = ""
    for (let step = 0; step < steps; step++) {
        const angle = (step / steps) * Math.PI * 2
        const radius = middle + reach * Math.cos(waves * angle)
        path += `${step ? "L" : "M"}${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`
    }
    return path + "Z"
}

/** Fine parallel waves filling a 300 x 200 sheet, printed faintly behind a note. */
function underprint(seed: number): string {
    const waves = 1.5 + (seed % 3) * 0.5
    const lean = ((seed >>> 3) % 7) / 7
    let path = ""
    for (let y = -20; y <= 220; y += 7) {
        for (let x = 0; x <= 300; x += 10) {
            const turn = (x / 300) * Math.PI * 2 * waves
            const height = y + 11 * Math.sin(turn + y * 0.022 + lean * 6) + 4 * Math.sin(turn * 2.5 - y * 0.03)
            path += `${x ? "L" : "M"}${x} ${height.toFixed(1)}`
        }
    }
    return path
}

/** Interlaced waves filling a 300 x 24 strip. */
function ribbon(seed: number): string {
    const waves = 5 + (seed % 4)
    let path = ""
    for (let strand = 0; strand < 8; strand++) {
        const phase = (strand / 8) * Math.PI * 2
        for (let x = 0; x <= 300; x += 3) {
            const turn = (x / 300) * Math.PI * 2
            const y = 12 + 7.5 * Math.sin(waves * turn + phase) + 3 * Math.sin(waves * 2 * turn - phase)
            path += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`
        }
    }
    return path
}

export { hash, ribbon, ringStrand, underprint }
