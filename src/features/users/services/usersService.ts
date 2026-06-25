import { apiClient } from "../../../services/apiClient"
import type {
    ApiIamPerson,
    ApiIamUser,
    ApiMaybeResponse,
    ApiResponse,
    IamPerson,
    IamUser,
    PersonFormValues,
    UserFormValues,
} from "../types/user.types"
import {
    normalizeBoolean,
    normalizeString,
    unwrapApiData,
} from "../utils/usersApiHelpers"

function mapApiUser(user: ApiIamUser): IamUser {
    return {
        id: normalizeString(user.id),
        personId: normalizeString(user.personId),
        username: normalizeString(user.username),
        isActive: normalizeBoolean(user.isActive, true),
        isVerified: normalizeBoolean(user.isVerified, false),
        lastLogin: normalizeString(user.lastLogin),
        createdAt: normalizeString(user.createdAt),
        createdBy: normalizeString(user.createdBy),
    }
}

function mapApiPerson(person: ApiIamPerson): IamPerson {
    return {
        id: normalizeString(person.id),
        firstName: normalizeString(person.firstName),
        lastName: normalizeString(person.lastName),
        email: normalizeString(person.email),
        phone: normalizeString(person.phone),
        birthDate: normalizeString(person.birthDate),
        createdAt: normalizeString(person.createdAt),
        createdBy: normalizeString(person.createdBy),
    }
}

function createUserPayload(values: UserFormValues) {
    return {
        personId: values.personId.trim(),
        username: values.username.trim(),
        password: values.password,
    }
}

function createPersonPayload(values: PersonFormValues) {
    return {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        birthDate: values.birthDate.trim(),
    }
}

function sortUsers(users: IamUser[]) {
    return [...users].sort((firstUser, secondUser) =>
        firstUser.username.localeCompare(secondUser.username),
    )
}

function sortPersons(persons: IamPerson[]) {
    return [...persons].sort((firstPerson, secondPerson) => {
        const firstName = `${firstPerson.firstName} ${firstPerson.lastName}`.trim()
        const secondName = `${secondPerson.firstName} ${secondPerson.lastName}`.trim()

        return firstName.localeCompare(secondName)
    })
}

export function createEmptyUserFormValues(): UserFormValues {
    return {
        personId: "",
        username: "",
        password: "",
    }
}

export function createEmptyPersonFormValues(): PersonFormValues {
    return {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        birthDate: "",
    }
}

export function mapPersonToFormValues(person: IamPerson): PersonFormValues {
    return {
        firstName: person.firstName,
        lastName: person.lastName,
        email: person.email,
        phone: person.phone,
        birthDate: person.birthDate,
    }
}

export async function getUsers(): Promise<IamUser[]> {
    const response = await apiClient.get<ApiResponse<ApiIamUser[]>>(
        "/api/v1/iam/users",
    )

    return sortUsers((response.data.data ?? []).map(mapApiUser))
}

export async function getUserById(userId: string): Promise<IamUser> {
    const response = await apiClient.get<ApiResponse<ApiIamUser>>(
        `/api/v1/iam/users/${userId}`,
    )

    return mapApiUser(response.data.data)
}

export async function createUser(values: UserFormValues): Promise<IamUser> {
    const response = await apiClient.post<ApiMaybeResponse<ApiIamUser>>(
        "/api/v1/iam/users",
        createUserPayload(values),
    )

    return mapApiUser(unwrapApiData(response.data))
}

export async function toggleUserActive(userId: string): Promise<IamUser> {
    const response = await apiClient.patch<ApiMaybeResponse<ApiIamUser>>(
        `/api/v1/iam/users/${userId}/toggle-active`,
    )

    return mapApiUser(unwrapApiData(response.data))
}

export async function deleteUser(userId: string) {
    await apiClient.delete(`/api/v1/iam/users/${userId}`)
}

export async function getPersons(): Promise<IamPerson[]> {
    const response = await apiClient.get<ApiResponse<ApiIamPerson[]>>(
        "/api/v1/iam/persons",
    )

    return sortPersons((response.data.data ?? []).map(mapApiPerson))
}

export async function getPersonById(personId: string): Promise<IamPerson> {
    const response = await apiClient.get<ApiResponse<ApiIamPerson>>(
        `/api/v1/iam/persons/${personId}`,
    )

    return mapApiPerson(response.data.data)
}

export async function createPerson(values: PersonFormValues): Promise<IamPerson> {
    const response = await apiClient.post<ApiMaybeResponse<ApiIamPerson>>(
        "/api/v1/iam/persons",
        createPersonPayload(values),
    )

    return mapApiPerson(unwrapApiData(response.data))
}

export async function updatePerson(
    personId: string,
    values: PersonFormValues,
): Promise<IamPerson> {
    const response = await apiClient.put<ApiMaybeResponse<ApiIamPerson>>(
        `/api/v1/iam/persons/${personId}`,
        createPersonPayload(values),
    )

    return mapApiPerson(unwrapApiData(response.data))
}

export async function deletePerson(personId: string) {
    await apiClient.delete(`/api/v1/iam/persons/${personId}`)
}