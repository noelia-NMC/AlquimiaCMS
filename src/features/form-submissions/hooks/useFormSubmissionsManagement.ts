import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import {
    deleteFormSubmission,
    getFormSubmissionById,
    getFormSubmissions,
    retryFormSubmissionNotification,
    updateFormSubmissionStatus,
} from "../services/formSubmissionsService";
import type {
    FormSubmissionCategory,
    FormSubmissionDetail,
    FormSubmissionNotice,
    FormSubmissionNotificationStatus,
    FormSubmissionStatus,
    FormSubmissionSummary,
} from "../types/formSubmission.types";
import {
    createFormSubmissionDateTime,
    getFormSubmissionCategoryQuery,
} from "../utils/formSubmissionFormatters";

function getRequestErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const responseMessage = (error.response?.data as { message?: string })
            ?.message;

        if (responseMessage) {
            return responseMessage;
        }
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return "Ocurrió un error al procesar la solicitud.";
}

export function useFormSubmissionsManagement() {
    const [submissions, setSubmissions] = useState<FormSubmissionSummary[]>([]);
    const [selectedSubmission, setSelectedSubmission] =
        useState<FormSubmissionDetail | null>(null);
    const [submissionToDelete, setSubmissionToDelete] = useState<{
        id: string;
        name: string;
    } | null>(null);
    const [category, setCategory] = useState<FormSubmissionCategory>("ALL");
    const [status, setStatus] = useState<FormSubmissionStatus | "ALL">("ALL");
    const [notificationStatus, setNotificationStatus] = useState<
        FormSubmissionNotificationStatus | "ALL"
    >("ALL");
    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [openingSubmissionId, setOpeningSubmissionId] = useState<
        string | null
    >(null);
    const [notice, setNotice] = useState<FormSubmissionNotice | null>(null);

    const showNotice = useCallback(
        (type: FormSubmissionNotice["type"], message: string) => {
            setNotice({ type, message });
        },
        [],
    );

    const loadSubmissions = useCallback(async () => {
        setIsLoading(true);

        try {
            const categoryQuery = getFormSubmissionCategoryQuery(category);
            const response = await getFormSubmissions({
                ...categoryQuery,
                status: status === "ALL" ? undefined : status,
                notificationStatus:
                    notificationStatus === "ALL"
                        ? undefined
                        : notificationStatus,
                search,
                from: createFormSubmissionDateTime(fromDate),
                to: createFormSubmissionDateTime(toDate, true),
                page,
                size: pageSize,
                sortBy: "createdAt",
                sortDir: "desc",
            });

            setSubmissions(response.items ?? []);
            setTotalElements(response.totalElements ?? 0);
            setTotalPages(response.totalPages ?? 0);

            if (response.totalPages > 0 && page >= response.totalPages) {
                setPage(response.totalPages - 1);
            }
        } catch (error) {
            showNotice("error", getRequestErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    }, [
        category,
        fromDate,
        notificationStatus,
        page,
        pageSize,
        search,
        showNotice,
        status,
        toDate,
    ]);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            () => void loadSubmissions(),
            search.trim() ? 350 : 0,
        );

        return () => window.clearTimeout(timeoutId);
    }, [loadSubmissions, search]);

    function handleCategoryChange(value: FormSubmissionCategory) {
        setCategory(value);
        setPage(0);
    }

    function handleStatusChange(value: FormSubmissionStatus | "ALL") {
        setStatus(value);
        setPage(0);
    }

    function handleNotificationStatusChange(
        value: FormSubmissionNotificationStatus | "ALL",
    ) {
        setNotificationStatus(value);
        setPage(0);
    }

    function handleSearchChange(value: string) {
        setSearch(value);
        setPage(0);
    }

    function handleFromDateChange(value: string) {
        setFromDate(value);
        setPage(0);
    }

    function handleToDateChange(value: string) {
        setToDate(value);
        setPage(0);
    }

    function handlePageSizeChange(value: number) {
        setPageSize(value);
        setPage(0);
    }

    function clearFilters() {
        setCategory("ALL");
        setStatus("ALL");
        setNotificationStatus("ALL");
        setSearch("");
        setFromDate("");
        setToDate("");
        setPage(0);
    }

    async function openSubmission(submissionId: string) {
        setOpeningSubmissionId(submissionId);

        try {
            const detail = await getFormSubmissionById(submissionId);
            setSelectedSubmission(detail);
        } catch (error) {
            showNotice("error", getRequestErrorMessage(error));
        } finally {
            setOpeningSubmissionId(null);
        }
    }

    function closeSubmission() {
        if (!isActionLoading) {
            setSelectedSubmission(null);
        }
    }

    async function changeSubmissionStatus(value: FormSubmissionStatus) {
        if (!selectedSubmission || selectedSubmission.status === value) {
            return;
        }

        setIsActionLoading(true);

        try {
            const updatedSubmission = await updateFormSubmissionStatus(
                selectedSubmission.id,
                value,
            );

            setSelectedSubmission(updatedSubmission);
            setSubmissions((currentSubmissions) =>
                currentSubmissions.map((submission) =>
                    submission.id === updatedSubmission.id
                        ? { ...submission, status: updatedSubmission.status }
                        : submission,
                ),
            );
            showNotice("success", "El estado de la solicitud fue actualizado.");
        } catch (error) {
            showNotice("error", getRequestErrorMessage(error));
        } finally {
            setIsActionLoading(false);
        }
    }

    async function retryNotification() {
        if (
            !selectedSubmission ||
            selectedSubmission.notificationStatus !== "FAILED"
        ) {
            return;
        }

        setIsActionLoading(true);

        try {
            const updatedSubmission = await retryFormSubmissionNotification(
                selectedSubmission.id,
            );

            setSelectedSubmission(updatedSubmission);
            setSubmissions((currentSubmissions) =>
                currentSubmissions.map((submission) =>
                    submission.id === updatedSubmission.id
                        ? {
                              ...submission,
                              notificationStatus:
                                  updatedSubmission.notificationStatus,
                              updatedAt: updatedSubmission.updatedAt,
                          }
                        : submission,
                ),
            );
            showNotice(
                "success",
                "El reintento de la notificación fue procesado.",
            );
        } catch (error) {
            showNotice("error", getRequestErrorMessage(error));
        } finally {
            setIsActionLoading(false);
        }
    }

    function requestDelete(submission: { id: string; name: string }) {
        setSubmissionToDelete({
            id: submission.id,
            name: submission.name,
        });
    }

    async function confirmDelete() {
        if (!submissionToDelete) {
            return;
        }

        setIsActionLoading(true);

        try {
            await deleteFormSubmission(submissionToDelete.id);

            if (selectedSubmission?.id === submissionToDelete.id) {
                setSelectedSubmission(null);
            }

            setSubmissionToDelete(null);
            showNotice("success", "La solicitud fue eliminada correctamente.");

            if (submissions.length === 1 && page > 0) {
                setPage((currentPage) => currentPage - 1);
            } else {
                await loadSubmissions();
            }
        } catch (error) {
            showNotice("error", getRequestErrorMessage(error));
        } finally {
            setIsActionLoading(false);
        }
    }

    const hasActiveFilters = Boolean(
        category !== "ALL" ||
        status !== "ALL" ||
        notificationStatus !== "ALL" ||
        search.trim() ||
        fromDate ||
        toDate,
    );

    return {
        submissions,
        selectedSubmission,
        submissionToDelete,
        category,
        status,
        notificationStatus,
        search,
        fromDate,
        toDate,
        page,
        pageSize,
        totalElements,
        totalPages,
        isLoading,
        isActionLoading,
        openingSubmissionId,
        notice,
        hasActiveFilters,
        setPage,
        setNotice,
        setSubmissionToDelete,
        handleCategoryChange,
        handleStatusChange,
        handleNotificationStatusChange,
        handleSearchChange,
        handleFromDateChange,
        handleToDateChange,
        handlePageSizeChange,
        clearFilters,
        openSubmission,
        closeSubmission,
        changeSubmissionStatus,
        retryNotification,
        requestDelete,
        confirmDelete,
    };
}

export type FormSubmissionsController = ReturnType<
    typeof useFormSubmissionsManagement
>;
