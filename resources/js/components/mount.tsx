import type { ReactNode } from "react"
import { createRoot } from "react-dom/client"
import "../../css/app.css"

/** Monta a view React no <div id="root"> da página */
export const mount = (node: ReactNode): void => {
    const root = document.getElementById("root")

    if (!root) {
        return
    }

    createRoot(root).render(node)
}
