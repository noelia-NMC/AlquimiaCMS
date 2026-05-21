import { Plus, Search } from "lucide-react"

interface GalleryPageHeaderProps {
    totalCount: number
    query: string
    onQueryChange: (value: string) => void
    onCreate: (file: File | null) => void
}

export function GalleryPageHeader({
    totalCount,
    query,
    onQueryChange,
    onCreate,
}: GalleryPageHeaderProps) {
    return (
        <header className="flex flex-col gap-4 font-alquimia-sans md:flex-row md:items-center md:justify-between">
            <div className="flex items-end gap-2">
                <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] text-alquimia-black">
                    Galería
                </h1>

                <span className="pb-0.5 text-xl font-semibold leading-none text-alquimia-muted/65">
                    {totalCount} Galería
                </span>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                <div className="relative w-full sm:w-64">
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder="Busca Galería"
                        className="h-9 w-full rounded-full border border-alquimia-border bg-alquimia-white px-4 pr-10 text-[13px] text-alquimia-black outline-none transition placeholder:text-alquimia-muted/60 focus:border-alquimia-black"
                    />

                    <Search
                        size={15}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-alquimia-black"
                    />
                </div>

                <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-alquimia-black px-4 text-[13px] font-medium text-alquimia-white transition hover:bg-alquimia-black/90">
                    <Plus size={15} />
                    Nuevo Galería

                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => onCreate(event.target.files?.[0] ?? null)}
                    />
                </label>
            </div>
        </header>
    )
}