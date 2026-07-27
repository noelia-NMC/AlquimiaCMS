import { CategoryDetailView } from "../components/general/CategoryDetailView"
import { CategoriesListView } from "../components/general/CategoriesListView"
import { useCategoriesManagement } from "../hooks/useCategoriesManagement"
import type { CategoriesInitialMode } from "../hooks/useCategoriesManagement"

interface CategoriesPageProps {
    initialMode?: CategoriesInitialMode
    categoryId?: string
    initialParentId?: string
    onExit?: () => void
}

export function CategoriesPage({
    initialMode = "list",
    categoryId,
    initialParentId,
    onExit,
}: CategoriesPageProps) {
    const categoriesManagement = useCategoriesManagement({
        initialMode,
        categoryId,
        initialParentId,
        onExit,
    })

    if (categoriesManagement.viewMode === "detail") {
        if (categoriesManagement.isLoading) {
            return (
                <section className="flex min-h-[320px] items-center justify-center font-alquimia-sans">
                    <p className="text-[13px] font-medium text-alquimia-muted">
                        Cargando categoría...
                    </p>
                </section>
            )
        }

        return (
            <CategoryDetailView
                draft={categoriesManagement.draft}
                parentCategoryOptions={
                    categoriesManagement.parentCategoryOptions
                }
                language={categoriesManagement.language}
                isCreating={categoriesManagement.isCreating}
                isSaving={categoriesManagement.isSaving}
                isLanguageOpen={categoriesManagement.isLanguageOpen}
                error={categoriesManagement.formError}
                notice={categoriesManagement.notice}
                onCloseNotice={categoriesManagement.handleCloseNotice}
                onBack={categoriesManagement.handleBack}
                onDraftChange={categoriesManagement.handleDraftChange}
                onLocalizedChange={
                    categoriesManagement.handleLocalizedChange
                }
                onNameChange={categoriesManagement.handleNameChange}
                onSave={() => void categoriesManagement.handleSave()}
                onDelete={() => void categoriesManagement.handleDelete()}
                onLanguageToggle={() =>
                    categoriesManagement.setIsLanguageOpen(
                        (currentValue) => !currentValue,
                    )
                }
                onLanguageSelect={
                    categoriesManagement.handleLanguageSelect
                }
                onMainImageChange={
                    categoriesManagement.handleMainImageChange
                }
            />
        )
    }

    return (
        <CategoriesListView
            categories={categoriesManagement.categories}
            totalCount={categoriesManagement.totalCount}
            totalPages={categoriesManagement.totalPages}
            query={categoriesManagement.query}
            filter={categoriesManagement.filter}
            page={categoriesManagement.page}
            pageSize={categoriesManagement.pageSize}
            isLoading={categoriesManagement.isLoading}
            isSaving={categoriesManagement.isSaving}
            notice={categoriesManagement.notice}
            onCloseNotice={categoriesManagement.handleCloseNotice}
            onQueryChange={categoriesManagement.handleQueryChange}
            onFilterChange={categoriesManagement.handleFilterChange}
            onPageChange={categoriesManagement.setPage}
            onPageSizeChange={categoriesManagement.handlePageSizeChange}
            onSelect={(category) =>
                void categoriesManagement.handleSelect(category)
            }
            onDelete={(category) =>
                categoriesManagement.handleDeleteFromList(category)
            }
            onCreate={categoriesManagement.handleCreate}
        />
    )
}