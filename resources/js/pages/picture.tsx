import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { isCancel } from "axios"
import { mount } from "../components/mount"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { getPictureApi, uploadPictureApi } from "../api/pictureApi"
import { getErrorMessage } from "../utils/getErrorMessage"

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"]

const extensionOf = (fileName: string): string => fileName.split(".").pop()?.toLowerCase() ?? ""

/** V4 - Minha foto: preview antes de enviar, upload com FormData e download como blob */
function PictureView() {
    const [file, setFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [currentUrl, setCurrentUrl] = useState<string | null>(null)
    const [version, setVersion] = useState(0)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isUploading, setIsUploading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    // Baixa a foto atual (a rota exige o cookie: <img src> sozinho não serviria)
    useEffect(() => {
        const controller = new AbortController()
        const urlBox: { value: string | null } = { value: null }

        const load = async () => {
            setIsLoading(true)

            try {
                const blob = await getPictureApi(controller.signal)
                urlBox.value = blob ? URL.createObjectURL(blob) : null
                setCurrentUrl(urlBox.value)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }

                setError(getErrorMessage(err, "Não foi possível carregar a foto."))
            }

            setIsLoading(false)
        }

        load()

        return () => {
            controller.abort()

            if (urlBox.value) {
                URL.revokeObjectURL(urlBox.value)
            }
        }
    }, [version])

    // Preview do arquivo escolhido; a limpeza libera o objeto da memória
    useEffect(() => {
        if (!file) {
            setPreviewUrl(null)
            return
        }

        const url = URL.createObjectURL(file)
        setPreviewUrl(url)

        return () => URL.revokeObjectURL(url)
    }, [file])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        setError("")
        setSuccess("")

        const chosen = event.target.files?.[0] ?? null

        if (!chosen) {
            setFile(null)
            return
        }

        if (!ALLOWED_EXTENSIONS.includes(extensionOf(chosen.name))) {
            setError(`Extensão inválida. Use: ${ALLOWED_EXTENSIONS.join(", ")}.`)
            setFile(null)
            event.target.value = ""
            return
        }

        setFile(chosen)
    }

    const handleChooseClick = () => {
        inputRef.current?.click()
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        if (!file) {
            setError("Escolha uma imagem primeiro.")
            return
        }

        setIsUploading(true)

        try {
            await uploadPictureApi(file)
            setSuccess("Foto enviada!")
            setFile(null)

            if (inputRef.current) {
                inputRef.current.value = ""
            }

            setVersion((current) => current + 1)
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível enviar a foto."))
        }

        setIsUploading(false)
    }

    return (
        <div className="row g-4">
            <section className="col-md-6 card shadow-sm p-4">
                <h2 className="h6">Foto atual</h2>
                <Status isLoading={isLoading} />
                {!isLoading && currentUrl && <img className="picture-preview rounded border" src={currentUrl} alt="Minha foto" />}
                {!isLoading && !currentUrl && <p className="text-muted">Você ainda não tem foto.</p>}
            </section>

            <form className="col-md-6 card shadow-sm p-4 d-flex flex-column gap-3" onSubmit={handleSubmit}>
                <h2 className="h6">Enviar nova foto</h2>
                <Status isLoading={isUploading} error={error} success={success} />

                <input ref={inputRef} className="d-none" type="file" accept=".jpg,.jpeg,.png,.gif,.webp" onChange={handleFileChange} />
                <button type="button" className="btn btn-outline-primary" onClick={handleChooseClick}>Escolher arquivo</button>

                {previewUrl && <img className="picture-preview rounded border" src={previewUrl} alt="Pré-visualização" />}
                {file && <p className="small text-muted mb-0">{file.name} · {(file.size / 1024).toFixed(1)} KB</p>}

                <button type="submit" className="btn btn-primary" disabled={!file || isUploading}>Enviar</button>
            </form>
        </div>
    )
}

mount(
    <Page title="Minha foto" active="picture">
        {() => <PictureView />}
    </Page>
)
