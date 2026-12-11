import {
    FormSubmissionDeleteModal,
    FormSubmissionDetailModal,
    FormSubmissionNoticeModal,
} from "../components/FormSubmissionModals";
import { FormSubmissionsListView } from "../components/FormSubmissionsListView";
import { useFormSubmissionsManagement } from "../hooks/useFormSubmissionsManagement";

export function FormSubmissionsPage() {
    const controller = useFormSubmissionsManagement();

    return (
        <>
            <FormSubmissionsListView controller={controller} />
            <FormSubmissionDetailModal controller={controller} />
            <FormSubmissionDeleteModal controller={controller} />
            <FormSubmissionNoticeModal controller={controller} />
        </>
    );
}
