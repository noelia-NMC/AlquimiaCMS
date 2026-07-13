import { ProducerDetailView } from "../components/general/ProducerDetailView"
import { ProducersListView } from "../components/general/ProducersListView"
import { useProducersManagement } from "../hooks/useProducersManagement"

export function ProducersPage() {
    const producersManagement = useProducersManagement()

    if (producersManagement.viewMode === "detail") {
        return (
            <ProducerDetailView
                draft={producersManagement.draft}
                language={producersManagement.language}
                isCreating={producersManagement.isCreating}
                isSaving={producersManagement.isSaving}
                isActionsOpen={producersManagement.isActionsOpen}
                isLanguageOpen={producersManagement.isLanguageOpen}
                error={producersManagement.formError}
                notice={producersManagement.notice}
                onNoticeClose={() => producersManagement.setNotice(null)}
                onBack={producersManagement.handleBack}
                onDraftChange={producersManagement.handleDraftChange}
                onLocalizedChange={producersManagement.handleLocalizedChange}
                onNameChange={producersManagement.handleNameChange}
                onSave={() => void producersManagement.handleSave()}
                onDelete={() => void producersManagement.handleDelete()}
                onSetStatus={(status) => void producersManagement.handleSetStatus(status)}
                onToggleActions={() =>
                    producersManagement.setIsActionsOpen((currentValue) => !currentValue)
                }
                onLanguageToggle={() =>
                    producersManagement.setIsLanguageOpen((currentValue) => !currentValue)
                }
                onLanguageSelect={producersManagement.handleLanguageSelect}
                onMainImageChange={producersManagement.handleMainImageChange}
                onBannerImageChange={producersManagement.handleBannerImageChange}
                onStoryVideoChange={producersManagement.handleStoryVideoChange}
            />
        )
    }

    return (
        <ProducersListView
            producers={producersManagement.producers}
            totalCount={producersManagement.totalCount}
            query={producersManagement.query}
            language={producersManagement.language}
            isLoading={producersManagement.isLoading}
            isSaving={producersManagement.isSaving}
            isLanguageOpen={producersManagement.isLanguageOpen}
            notice={producersManagement.notice}
            onCloseNotice={() => producersManagement.setNotice(null)}
            onQueryChange={producersManagement.setQuery}
            onLanguageToggle={() =>
                producersManagement.setIsLanguageOpen((currentValue) => !currentValue)
            }
            onLanguageSelect={producersManagement.handleLanguageSelect}
            onSelect={(producer) => void producersManagement.handleSelect(producer)}
            onDelete={(producer) => producersManagement.handleDeleteFromList(producer)}
            onCreate={producersManagement.handleCreate}
        />
    )
}