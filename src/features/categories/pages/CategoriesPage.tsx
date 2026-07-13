import { CategoryDetailView } from "../components/general/CategoryDetailView"
import { CategoriesListView } from "../components/general/CategoriesListView"
import { useCategoriesManagement } from "../hooks/useCategoriesManagement"

export function CategoriesPage() {
    const categoriesManagement = useCategoriesManagement()

    if (categoriesManagement.viewMode === "detail") {
        return (
            <CategoryDetailView
                draft={categoriesManagement.draft}
                parentCategoryOptions={categoriesManagement.parentCategoryOptions}
                language={categoriesManagement.language}
                isCreating={categoriesManagement.isCreating}
                isSaving={categoriesManagement.isSaving}
                isLanguageOpen={categoriesManagement.isLanguageOpen}
                error={categoriesManagement.formError}
                notice={categoriesManagement.notice}
                onCloseNotice={() => categoriesManagement.setNotice(null)}
                onBack={categoriesManagement.handleBack}
                onDraftChange={categoriesManagement.handleDraftChange}
                onLocalizedChange={categoriesManagement.handleLocalizedChange}
                onNameChange={categoriesManagement.handleNameChange}
                onSave={() => void categoriesManagement.handleSave()}
                onDelete={() => void categoriesManagement.handleDelete()}
                onLanguageToggle={() =>
                    categoriesManagement.setIsLanguageOpen((currentValue) => !currentValue)
                }
                onLanguageSelect={categoriesManagement.handleLanguageSelect}
                onMainImageChange={categoriesManagement.handleMainImageChange}
            />
        )
    }

    return (
        <CategoriesListView
            categories={categoriesManagement.categories}
            totalCount={categoriesManagement.totalCount}
            query={categoriesManagement.query}
            language={categoriesManagement.language}
            isLoading={categoriesManagement.isLoading}
            isSaving={categoriesManagement.isSaving}
            isLanguageOpen={categoriesManagement.isLanguageOpen}
            notice={categoriesManagement.notice}
            onCloseNotice={() => categoriesManagement.setNotice(null)}
            onQueryChange={categoriesManagement.setQuery}
            onLanguageToggle={() =>
                categoriesManagement.setIsLanguageOpen((currentValue) => !currentValue)
            }
            onLanguageSelect={categoriesManagement.handleLanguageSelect}
            onSelect={(category) => void categoriesManagement.handleSelect(category)}
            onDelete={(category) => void categoriesManagement.handleDeleteFromList(category)}
            onCreate={categoriesManagement.handleCreate}
        />
    )
}