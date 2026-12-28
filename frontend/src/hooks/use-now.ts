import { useEffect, useState } from "react"

/** The current time, updated as each second begins. */
function useNow(): number {
    const [now, setNow] = useState(Date.now)

    useEffect(() => {
        let timer: number
        const schedule = () => {
            timer = window.setTimeout(() => {
                setNow(Date.now())
                schedule()
            }, 1000 - (Date.now() % 1000))
        }
        schedule()
        return () => window.clearTimeout(timer)
    }, [])

    return now
}

export { useNow }
