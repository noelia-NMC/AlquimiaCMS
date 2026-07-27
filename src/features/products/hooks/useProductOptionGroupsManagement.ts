import { useState } from "react"
import type {
    ProductOptionAssignmentRequest,
    ProductOptionAssignmentResponse,
    ProductOptionGroupPayload,
    ProductOptionGroupResponse,
    ProductOptionValuePayload,
} from "../types/product.types"
import {
    assignProductOptionGroup,
    createProductOptionGroup,
    deleteProductOptionGroup,
    getAllProductOptionGroups,
    getProductOptionAssignments,
    getProductOptionGroup,
    normalizeProductOptionAssignmentRequest,
    normalizeProductOptionGroupRequest,
    removeProductOptionGroup,
    updateProductOptionGroup,
} from "../services/productOptionGroupService"

interface UseProductOptionGroupsManagementParams {
    onRefreshProduct?: () => Promise<void> | void
    onNotice: (type: "success" | "error", message: string) => void
    getErrorMessage: (error: unknown) => string
}

function createEmptyOptionValue(displayOrder = 0): ProductOptionValuePayload {
    return {
        code: "",
        label: "",
        description: "",
        priceDelta: "0",
        isDefault: false,
        displayOrder: String(displayOrder),
        isActive: true,
    }
}

function createEmptyOptionGroup(displayOrder = 0): ProductOptionGroupPayload {
    return {
        code: "",
        name: "",
        description: "",
        inputType: "SINGLE_SELECT",
        isRequired: false,
        minSelections: "0",
        maxSelections: "1",
        displayOrder: String(displayOrder),
        isActive: true,
        values: [createEmptyOptionValue()],
    }
}

function createEmptyAssignment(
    displayOrderOverride = 0,
): ProductOptionAssignmentRequest {
    return {
        optionGroupId: "",
        isRequiredOverride: undefined,
        displayOrderOverride,
        isActive: true,
    }
}

function getNextGroupDisplayOrder(groups: ProductOptionGroupResponse[]) {
    if (groups.length === 0) {
        return 0
    }

    return Math.max(...groups.map((group) => group.displayOrder)) + 1
}

function getNextAssignmentDisplayOrder(
    assignments: ProductOptionAssignmentResponse[],
) {
    if (assignments.length === 0) {
        return 0
    }

    return Math.max(...assignments.map((assignment) => assignment.displayOrder)) + 1
}

function mapOptionGroupToPayload(
    group: ProductOptionGroupResponse,
): ProductOptionGroupPayload {
    return {
        code: group.code,
        name: group.name,
        description: group.description ?? "",
        inputType: group.inputType,
        isRequired: group.isRequired,
        minSelections: String(group.minSelections),
        maxSelections: String(group.maxSelections),
        displayOrder: String(group.displayOrder),
        isActive: group.isActive,
        values: group.values.map((value) => ({
            id: value.id,
            code: value.code,
            label: value.label,
            description: value.description ?? "",
            priceDelta: String(value.priceDelta),
            isDefault: value.isDefault,
            displayOrder: String(value.displayOrder),
            isActive: value.isActive,
        })),
    }
}

function mapAssignmentToRequest(
    assignment: ProductOptionAssignmentResponse,
): ProductOptionAssignmentRequest {
    return {
        optionGroupId: assignment.optionGroup.id,
        isRequiredOverride: assignment.isRequired,
        displayOrderOverride: assignment.displayOrder,
        isActive: assignment.isActive,
    }
}

function validateNonNegativeInteger(value: string, fieldName: string) {
    const numericValue = Number(value)

    if (!Number.isInteger(numericValue) || numericValue < 0) {
        return `${fieldName} debe ser un número entero mayor o igual a 0.`
    }

    return ""
}

export function useProductOptionGroupsManagement({
    onRefreshProduct,
    onNotice,
    getErrorMessage,
}: UseProductOptionGroupsManagementParams) {
    const [optionGroups, setOptionGroups] = useState<
        ProductOptionGroupResponse[]
    >([])
    const [optionAssignments, setOptionAssignments] = useState<
        ProductOptionAssignmentResponse[]
    >([])
    const [optionGroupDraft, setOptionGroupDraft] =
        useState<ProductOptionGroupPayload>(() => createEmptyOptionGroup())
    const [optionAssignmentDraft, setOptionAssignmentDraft] =
        useState<ProductOptionAssignmentRequest>(() => createEmptyAssignment())
    const [editingOptionGroupId, setEditingOptionGroupId] = useState<
        string | null
    >(null)
    const [editingAssignmentGroupId, setEditingAssignmentGroupId] = useState<
        string | null
    >(null)
    const [editingAssignmentOriginal, setEditingAssignmentOriginal] = useState<
        ProductOptionAssignmentRequest | null
    >(null)
    const [isLoadingOptionGroups, setIsLoadingOptionGroups] = useState(false)
    const [isLoadingOptionGroupDetail, setIsLoadingOptionGroupDetail] =
        useState(false)
    const [isLoadingOptionAssignments, setIsLoadingOptionAssignments] =
        useState(false)
    const [isSavingOptionGroup, setIsSavingOptionGroup] = useState(false)
    const [isSavingOptionAssignment, setIsSavingOptionAssignment] =
        useState(false)
    const [deletingOptionGroupId, setDeletingOptionGroupId] = useState<
        string | null
    >(null)
    const [removingAssignmentGroupId, setRemovingAssignmentGroupId] = useState<
        string | null
    >(null)

    function resetOptionGroupForm(
        displayOrder = getNextGroupDisplayOrder(optionGroups),
    ) {
        setOptionGroupDraft(createEmptyOptionGroup(displayOrder))
        setEditingOptionGroupId(null)
    }

    function resetOptionAssignmentForm(
        displayOrder = getNextAssignmentDisplayOrder(optionAssignments),
    ) {
        setOptionAssignmentDraft(createEmptyAssignment(displayOrder))
        setEditingAssignmentGroupId(null)
        setEditingAssignmentOriginal(null)
    }

    async function loadOptionGroups() {
        setIsLoadingOptionGroups(true)

        try {
            const response = await getAllProductOptionGroups({
                sortBy: "displayOrder",
                sortDir: "asc",
            })
            setOptionGroups(response)
            return response
        } catch (error) {
            setOptionGroups([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingOptionGroups(false)
        }
    }

    async function loadOptionAssignments(productId: string) {
        setIsLoadingOptionAssignments(true)

        try {
            const response = await getProductOptionAssignments(productId)
            setOptionAssignments(response)
            return response
        } catch (error) {
            setOptionAssignments([])
            onNotice("error", getErrorMessage(error))
            return []
        } finally {
            setIsLoadingOptionAssignments(false)
        }
    }

    async function loadProductOptionGroups(productId: string) {
        const [groups, assignments] = await Promise.all([
            loadOptionGroups(),
            loadOptionAssignments(productId),
        ])

        return { groups, assignments }
    }

    function clearProductOptionGroups() {
        setOptionGroups([])
        setOptionAssignments([])
        setOptionGroupDraft(createEmptyOptionGroup())
        setOptionAssignmentDraft(createEmptyAssignment())
        setEditingOptionGroupId(null)
        setEditingAssignmentGroupId(null)
        setEditingAssignmentOriginal(null)
        setIsLoadingOptionGroups(false)
        setIsLoadingOptionGroupDetail(false)
        setIsLoadingOptionAssignments(false)
        setIsSavingOptionGroup(false)
        setIsSavingOptionAssignment(false)
        setDeletingOptionGroupId(null)
        setRemovingAssignmentGroupId(null)
    }

    function handleOptionGroupChange<K extends keyof ProductOptionGroupPayload>(
        field: K,
        value: ProductOptionGroupPayload[K],
    ) {
        setOptionGroupDraft((currentDraft) => {
            if (field !== "inputType" || value !== "SINGLE_SELECT") {
                return { ...currentDraft, [field]: value }
            }

            let defaultWasFound = false
            const values = currentDraft.values.map((optionValue) => {
                if (!optionValue.isDefault || defaultWasFound) {
                    return { ...optionValue, isDefault: false }
                }

                defaultWasFound = true
                return optionValue
            })

            return {
                ...currentDraft,
                inputType: "SINGLE_SELECT",
                maxSelections: "1",
                values,
            }
        })
    }

    function handleOptionValueChange<K extends keyof ProductOptionValuePayload>(
        index: number,
        field: K,
        value: ProductOptionValuePayload[K],
    ) {
        setOptionGroupDraft((currentDraft) => ({
            ...currentDraft,
            values: currentDraft.values.map((optionValue, valueIndex) => {
                if (valueIndex !== index) {
                    if (
                        field === "isDefault" &&
                        value === true &&
                        currentDraft.inputType === "SINGLE_SELECT"
                    ) {
                        return { ...optionValue, isDefault: false }
                    }

                    return optionValue
                }

                return { ...optionValue, [field]: value }
            }),
        }))
    }

    function handleAddOptionValue() {
        setOptionGroupDraft((currentDraft) => ({
            ...currentDraft,
            values: [
                ...currentDraft.values,
                createEmptyOptionValue(currentDraft.values.length),
            ],
        }))
    }

    function handleRemoveOptionValue(index: number) {
        setOptionGroupDraft((currentDraft) => ({
            ...currentDraft,
            values: currentDraft.values.filter(
                (_optionValue, valueIndex) => valueIndex !== index,
            ),
        }))
    }

    async function handleEditOptionGroup(groupId: string) {
        if (isLoadingOptionGroupDetail || isSavingOptionGroup) {
            return false
        }

        setIsLoadingOptionGroupDetail(true)

        try {
            const detail = await getProductOptionGroup(groupId)
            setEditingOptionGroupId(detail.id)
            setOptionGroupDraft(mapOptionGroupToPayload(detail))
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsLoadingOptionGroupDetail(false)
        }
    }

    function validateOptionGroup() {
        const normalizedDraft = normalizeProductOptionGroupRequest(optionGroupDraft)

        if (!normalizedDraft.code) {
            return "Ingresa el código del grupo de opciones."
        }

        if (!normalizedDraft.name) {
            return "Ingresa el nombre del grupo de opciones."
        }

        const duplicatedCode = optionGroups.some(
            (group) =>
                group.id !== editingOptionGroupId &&
                group.code.trim().toUpperCase() === normalizedDraft.code,
        )

        if (duplicatedCode) {
            return "Ya existe un grupo de opciones con este código."
        }

        const displayOrderError = validateNonNegativeInteger(
            optionGroupDraft.displayOrder,
            "El orden de aparición",
        )

        if (displayOrderError) {
            return displayOrderError
        }

        const minSelectionsError = validateNonNegativeInteger(
            optionGroupDraft.minSelections,
            "La selección mínima",
        )

        if (minSelectionsError) {
            return minSelectionsError
        }

        const maxSelections = Number(optionGroupDraft.maxSelections)

        if (!Number.isInteger(maxSelections) || maxSelections < 1) {
            return "La selección máxima debe ser un número entero mayor o igual a 1."
        }

        if (normalizedDraft.minSelections! > normalizedDraft.maxSelections!) {
            return "La selección mínima no puede ser mayor a la máxima."
        }

        if (normalizedDraft.isRequired && normalizedDraft.minSelections === 0) {
            return "Un grupo obligatorio debe requerir al menos una selección."
        }

        if (normalizedDraft.values!.length === 0) {
            return "Agrega al menos un valor al grupo de opciones."
        }

        const valueCodes = new Set<string>()
        let defaultValues = 0
        let activeValues = 0

        for (let index = 0; index < optionGroupDraft.values.length; index += 1) {
            const value = optionGroupDraft.values[index]
            const normalizedValue = normalizedDraft.values![index]
            const position = index + 1

            if (!normalizedValue.code) {
                return `Ingresa el código del valor ${position}.`
            }

            if (!normalizedValue.label) {
                return `Ingresa la etiqueta del valor ${position}.`
            }

            if (valueCodes.has(normalizedValue.code)) {
                return `El código ${normalizedValue.code} está repetido dentro del grupo.`
            }

            valueCodes.add(normalizedValue.code)

            const priceDelta = Number(value.priceDelta)
            if (!Number.isFinite(priceDelta) || priceDelta < 0) {
                return `El precio adicional del valor ${position} debe ser mayor o igual a 0.`
            }

            const valueOrderError = validateNonNegativeInteger(
                value.displayOrder,
                `El orden del valor ${position}`,
            )

            if (valueOrderError) {
                return valueOrderError
            }

            if (value.isActive) {
                activeValues += 1
            }

            if (value.isDefault) {
                if (!value.isActive) {
                    return `El valor predeterminado ${position} debe estar activo.`
                }
                defaultValues += 1
            }
        }

        if (normalizedDraft.maxSelections! > activeValues) {
            return "La selección máxima no puede superar la cantidad de valores activos."
        }

        if (
            normalizedDraft.inputType === "SINGLE_SELECT" &&
            defaultValues > 1
        ) {
            return "Un grupo de selección única solo puede tener un valor predeterminado."
        }

        if (defaultValues > normalizedDraft.maxSelections!) {
            return "Los valores predeterminados no pueden superar la selección máxima."
        }

        return ""
    }

    async function handleSaveOptionGroup(productId: string | null) {
        if (isSavingOptionGroup) {
            return false
        }

        const validationMessage = validateOptionGroup()

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingOptionGroup(true)

        try {
            if (editingOptionGroupId) {
                await updateProductOptionGroup(
                    editingOptionGroupId,
                    optionGroupDraft,
                )
            } else {
                await createProductOptionGroup(optionGroupDraft)
            }

            const refreshedGroups = await loadOptionGroups()
            resetOptionGroupForm(getNextGroupDisplayOrder(refreshedGroups))

            if (productId) {
                await loadOptionAssignments(productId)
            }

            onNotice(
                "success",
                editingOptionGroupId
                    ? "Grupo de opciones actualizado correctamente."
                    : "Grupo de opciones creado correctamente.",
            )
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingOptionGroup(false)
        }
    }

    async function handleDeleteOptionGroup(
        productId: string | null,
        groupId: string,
    ) {
        if (deletingOptionGroupId) {
            return false
        }

        const isAssigned = optionAssignments.some(
            (assignment) => assignment.optionGroup.id === groupId,
        )

        if (isAssigned) {
            onNotice(
                "error",
                "Primero quita este grupo de las opciones asignadas al producto.",
            )
            return false
        }

        setDeletingOptionGroupId(groupId)

        try {
            await deleteProductOptionGroup(groupId)
            const refreshedGroups = await loadOptionGroups()

            if (editingOptionGroupId === groupId) {
                resetOptionGroupForm(getNextGroupDisplayOrder(refreshedGroups))
            }

            if (productId) {
                await loadOptionAssignments(productId)
            }

            onNotice("success", "Grupo de opciones eliminado correctamente.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setDeletingOptionGroupId(null)
        }
    }

    function handleOptionAssignmentChange<
        K extends keyof ProductOptionAssignmentRequest,
    >(field: K, value: ProductOptionAssignmentRequest[K]) {
        setOptionAssignmentDraft((currentDraft) => ({
            ...currentDraft,
            [field]: value,
        }))
    }

    function handleEditOptionAssignment(
        assignment: ProductOptionAssignmentResponse,
    ) {
        if (isSavingOptionAssignment || removingAssignmentGroupId) {
            return false
        }

        const draft = mapAssignmentToRequest(assignment)
        setEditingAssignmentGroupId(assignment.optionGroup.id)
        setEditingAssignmentOriginal(draft)
        setOptionAssignmentDraft(draft)
        return true
    }

    function validateOptionAssignment() {
        const normalizedDraft = normalizeProductOptionAssignmentRequest(
            optionAssignmentDraft,
        )

        if (!normalizedDraft.optionGroupId) {
            return "Selecciona un grupo de opciones."
        }

        const selectedGroup = optionGroups.find(
            (group) => group.id === normalizedDraft.optionGroupId,
        )

        if (!selectedGroup) {
            return "El grupo de opciones seleccionado ya no está disponible."
        }

        if (!selectedGroup.isActive) {
            return "Solo puedes asignar grupos de opciones activos."
        }

        const isDuplicated = optionAssignments.some(
            (assignment) =>
                assignment.optionGroup.id !== editingAssignmentGroupId &&
                assignment.optionGroup.id === normalizedDraft.optionGroupId,
        )

        if (isDuplicated) {
            return "Este grupo de opciones ya está asignado al producto."
        }

        if (
            optionAssignmentDraft.displayOrderOverride !== undefined &&
            (!Number.isInteger(optionAssignmentDraft.displayOrderOverride) ||
                optionAssignmentDraft.displayOrderOverride < 0)
        ) {
            return "El orden de la asignación debe ser un número entero mayor o igual a 0."
        }

        return ""
    }

    async function handleSaveOptionAssignment(productId: string | null) {
        if (!productId || isSavingOptionAssignment) {
            return false
        }

        const validationMessage = validateOptionAssignment()

        if (validationMessage) {
            onNotice("error", validationMessage)
            return false
        }

        setIsSavingOptionAssignment(true)
        let removedOriginalAssignment = false

        try {
            if (editingAssignmentGroupId) {
                await removeProductOptionGroup(productId, editingAssignmentGroupId)
                removedOriginalAssignment = true
            }

            await assignProductOptionGroup(productId, optionAssignmentDraft)
            const refreshedAssignments = await loadOptionAssignments(productId)
            resetOptionAssignmentForm(
                getNextAssignmentDisplayOrder(refreshedAssignments),
            )

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice(
                "success",
                editingAssignmentGroupId
                    ? "Asignación actualizada correctamente."
                    : "Grupo de opciones asignado correctamente.",
            )
            return true
        } catch (error) {
            if (removedOriginalAssignment && editingAssignmentOriginal) {
                try {
                    await assignProductOptionGroup(
                        productId,
                        editingAssignmentOriginal,
                    )
                } catch {
                    await loadOptionAssignments(productId)
                }
            }

            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setIsSavingOptionAssignment(false)
        }
    }

    async function handleRemoveOptionAssignment(
        productId: string | null,
        optionGroupId: string,
    ) {
        if (!productId || removingAssignmentGroupId) {
            return false
        }

        setRemovingAssignmentGroupId(optionGroupId)

        try {
            await removeProductOptionGroup(productId, optionGroupId)
            const refreshedAssignments = await loadOptionAssignments(productId)

            if (editingAssignmentGroupId === optionGroupId) {
                resetOptionAssignmentForm(
                    getNextAssignmentDisplayOrder(refreshedAssignments),
                )
            }

            if (onRefreshProduct) {
                await onRefreshProduct()
            }

            onNotice("success", "Grupo de opciones quitado del producto.")
            return true
        } catch (error) {
            onNotice("error", getErrorMessage(error))
            return false
        } finally {
            setRemovingAssignmentGroupId(null)
        }
    }

    return {
        optionGroups,
        optionAssignments,
        optionGroupDraft,
        optionAssignmentDraft,
        editingOptionGroupId,
        editingAssignmentGroupId,
        isLoadingOptionGroups,
        isLoadingOptionGroupDetail,
        isLoadingOptionAssignments,
        isSavingOptionGroup,
        isSavingOptionAssignment,
        deletingOptionGroupId,
        removingAssignmentGroupId,
        setOptionGroups,
        setOptionAssignments,
        setOptionGroupDraft,
        setOptionAssignmentDraft,
        loadOptionGroups,
        loadOptionAssignments,
        loadProductOptionGroups,
        clearProductOptionGroups,
        resetOptionGroupForm,
        resetOptionAssignmentForm,
        handleOptionGroupChange,
        handleOptionValueChange,
        handleAddOptionValue,
        handleRemoveOptionValue,
        handleEditOptionGroup,
        handleSaveOptionGroup,
        handleDeleteOptionGroup,
        handleOptionAssignmentChange,
        handleEditOptionAssignment,
        handleSaveOptionAssignment,
        handleRemoveOptionAssignment,
    }
}
