import { ProducerDetailView } from "../../producers/components/general/ProducerDetailView"
import { ProducersListView } from "../../producers/components/general/ProducersListView"
import { useProducersManagement } from "../../producers/hooks/useProducersManagement"

export function WebsiteProducersPage() {
    const producersManagement = useProducersManagement()

    if (producersManagement.viewMode === "detail") {
        return (
            <ProducerDetailView
                producerId={producersManagement.selectedProducerId}
                draft={producersManagement.draft}
                language={producersManagement.language}
                isCreating={producersManagement.isCreating}
                isSaving={producersManagement.isSaving}
                isActionsOpen={producersManagement.isActionsOpen}
                isLanguageOpen={producersManagement.isLanguageOpen}
                error={producersManagement.formError}
                notice={producersManagement.notice}
                onNotice={producersManagement.setNotice}
                onNoticeClose={() => producersManagement.setNotice(null)}
                onBack={producersManagement.handleBack}
                onDraftChange={producersManagement.handleDraftChange}
                onLocalizedChange={producersManagement.handleLocalizedChange}
                onNameChange={producersManagement.handleNameChange}
                onSave={() => void producersManagement.handleSave()}
                onDelete={() => void producersManagement.handleDelete()}
                onSetStatus={(status) =>
                    void producersManagement.handleSetStatus(status)
                }
                onToggleActions={() => {
                    producersManagement.setIsActionsOpen(
                        (currentValue) => !currentValue,
                    )
                    producersManagement.setIsLanguageOpen(false)
                }}
                onLanguageToggle={() => {
                    producersManagement.setIsLanguageOpen(
                        (currentValue) => !currentValue,
                    )
                    producersManagement.setIsActionsOpen(false)
                }}
                onLanguageSelect={producersManagement.handleLanguageSelect}
                onMediaChange={producersManagement.handleMediaChange}
                onGalleryImagesAdd={
                    producersManagement.handleGalleryImagesAdd
                }
                onGalleryImageRemove={
                    producersManagement.handleGalleryImageRemove
                }
            />
        )
    }

    return (
        <ProducersListView
            producers={producersManagement.producers}
            totalCount={producersManagement.totalCount}
            totalPages={producersManagement.totalPages}
            query={producersManagement.query}
            filter={producersManagement.filter}
            page={producersManagement.page}
            pageSize={producersManagement.pageSize}
            isLoading={producersManagement.isLoading}
            isSaving={producersManagement.isSaving}
            notice={producersManagement.notice}
            onNotice={producersManagement.setNotice}
            onCloseNotice={() => producersManagement.setNotice(null)}
            onQueryChange={producersManagement.handleQueryChange}
            onFilterChange={producersManagement.handleFilterChange}
            onPageChange={producersManagement.setPage}
            onPageSizeChange={producersManagement.handlePageSizeChange}
            onSelect={(producer) =>
                void producersManagement.handleSelect(producer)
            }
            onDelete={(producer) =>
                producersManagement.handleDeleteFromList(producer)
            }
            onCreate={producersManagement.handleCreate}
        />
    )
}
