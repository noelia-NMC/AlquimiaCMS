import { CheckCircle2, XCircle } from "lucide-react"
import type { ToastMessage } from "../types/typeGroup.types"

interface TypeGroupsToastProps {
    toast: ToastMessage | null
}

export function TypeGroupsToast({ toast }: TypeGroupsToastProps) {
    if (!toast) {
        return null
    }

    const isSuccess = toast.type === "success"
    const Icon = isSuccess ? CheckCircle2 : XCircle

    return (
        <div className="fixed right-5 top-5 z-100 w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-alquimia-border bg-alquimia-white p-4 shadow-2xl">
            <div className="flex items-start gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isSuccess
                            ? "bg-alquimia-success/10 text-alquimia-success"
                            : "bg-alquimia-danger/10 text-alquimia-danger"
                    }`}
                >
                    <Icon className="h-5 w-5" />
                </div>

                <div>
                    <p className="text-sm font-bold text-alquimia-black">
                        {isSuccess ? "Operación realizada" : "No se pudo completar"}
                    </p>

                    <p className="mt-1 text-sm font-semibold leading-5 text-alquimia-muted">
                        {toast.message}
                    </p>
                </div>
            </div>
        </div>
    )
}