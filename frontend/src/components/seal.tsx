import { ringStrand } from "@/lib/guilloche"
import { useMemo } from "react"

interface Ring {
    /** Radii, where 100 reaches the edge of the seal. */
    inner: number
    outer: number
    waves: number
    strands: number
}

/** An engraved seal built from latticed rings. */
export default function Seal({ rings, className }: { rings: Ring[]; className: string }) {
    const drawn = useMemo(() => rings.map((ring) => ({
        ...ring, path: ringStrand(ring.inner, ring.outer, ring.waves),
    })), [rings])

    return (
        <svg className={className} viewBox="-101 -101 202 202" aria-hidden="true">
            {drawn.map(({ path, waves, strands }, ring) => (
                <g key={ring}>
                    {Array.from({ length: strands }, (_, strand) => (
                        <path key={strand} d={path}
                            transform={`rotate(${(strand * 360) / (waves * strands)})`} />
                    ))}
                </g>
            ))}
        </svg>
    )
}

export type { Ring }
