import { copyText } from "@/lib/clipboard"
import { MAX_METADATA, type MetadataField } from "@/lib/otp"
import { useRef, useState } from "react"

interface MetadataFieldsProps {
    fields: MetadataField[]
    onChange: (fields: MetadataField[]) => void
}

/** An editable list of the user's own name and value pairs. Values may be passwords, so they start hidden. */
export default function MetadataFields({ fields, onChange }: MetadataFieldsProps) {
    // Stable row keys: with index keys, removing a revealed row would reveal the one after it.
    const nextKey = useRef(fields.length)
    const [keys, setKeys] = useState(() => fields.map((_, index) => index))

    const add = () => {
        setKeys([...keys, nextKey.current++])
        onChange([...fields, { name: "", value: "" }])
    }
    const remove = (index: number) => {
        setKeys(keys.filter((_, i) => i !== index))
        onChange(fields.filter((_, i) => i !== index))
    }

    return (
        <fieldset className="metadata">
            <legend>Extra details, such as a password (optional)</legend>
            {fields.map((field, index) => (
                <MetadataRow key={keys[index]} field={field} position={index + 1}
                    onChange={(next) => onChange(fields.map((current, i) => (i === index ? next : current)))}
                    onRemove={() => remove(index)} />
            ))}
            {fields.length < MAX_METADATA && (
                <button type="button" className="link" onClick={add}>
                    Add a detail
                </button>
            )}
        </fieldset>
    )
}

interface MetadataRowProps {
    field: MetadataField
    position: number
    onChange: (field: MetadataField) => void
    onRemove: () => void
}

function MetadataRow({ field, position, onChange, onRemove }: MetadataRowProps) {
    const [shown, setShown] = useState(false)
    const [copyResult, setCopyResult] = useState("")
    const name = field.name || `detail ${position}`

    const copy = () => copyText(field.value).then(
        () => setCopyResult("Copied"),
        () => setCopyResult("Couldn't copy"),
    )

    return (
        <div className="metadata-row">
            <input aria-label={`Detail ${position} name`} placeholder="Name" maxLength={50} autoComplete="off"
                // Only a newly added row is blank when it appears.
                autoFocus={!field.name && !field.value}
                value={field.name} onChange={(event) => onChange({ ...field, name: event.target.value })} />
            <input aria-label={`Detail ${position} value`} placeholder="Value" maxLength={1000}
                type={shown ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" spellCheck={false}
                value={field.value} onChange={(event) => {
                    setCopyResult("")
                    onChange({ ...field, value: event.target.value })
                }} />
            <div className="metadata-actions">
                <span role="status">{copyResult}</span>
                <button type="button" className="link" aria-label={`${shown ? "Hide" : "Show"} ${name}`}
                    onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
                <button type="button" className="link" aria-label={`Copy ${name}`} disabled={!field.value}
                    onClick={copy}>Copy</button>
                <button type="button" className="link" aria-label={`Remove ${name}`}
                    onClick={onRemove}>Remove</button>
            </div>
        </div>
    )
}
