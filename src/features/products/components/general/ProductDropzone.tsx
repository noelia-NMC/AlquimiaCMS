import { ImageIcon } from "lucide-react"
import type { ProductImage } from "../../types/product.types"

interface ProductDropzoneProps {
    label: string
    image: ProductImage | null
    onChange: (file: File | null) => void
}

export function ProductDropzone({ label, image, onChange }: ProductDropzoneProps) {
    return (
        <div>
            <span className="text-[13px] font-medium text-alquimia-black">
                {label}
            </span>

            <label className="mt-2 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-md border border-alquimia-border bg-alquimia-cream/25 px-4 py-5 text-center transition hover:bg-alquimia-soft">
                <ImageIcon size={18} className="text-alquimia-black" />

                <span className="mt-2 text-[13px] font-medium text-alquimia-black">
                    {image ? image.name : "Arrastra tu imagen aquí"}
                </span>

                <span className="mt-1 text-[12px] text-alquimia-muted">
                    {image ? `${image.dimensions} | ${image.size}` : "o haga clic para buscar un archivo"}
                </span>

                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => onChange(event.target.files?.[0] ?? null)}
                />
            </label>
        </div>
    )
}