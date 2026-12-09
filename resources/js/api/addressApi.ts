import clientApi from "./_clientApi"
import type { Address, AddressCreate, AddressUpdate } from "../types/models"

/** /me/addresses: o dono vem do token, nunca do corpo */

export const listAddressesApi = async (signal?: AbortSignal): Promise<Address[]> => {
    const { data } = await clientApi.get<Address[]>("/me/addresses", { signal })

    return data
}

export const createAddressApi = async (body: AddressCreate): Promise<Address> => {
    const { data } = await clientApi.post<Address>("/me/addresses", body)

    return data
}

export const updateAddressApi = async (id: number, body: AddressUpdate): Promise<Address> => {
    const { data } = await clientApi.put<Address>(`/me/addresses/${id}`, body)

    return data
}

export const deleteAddressApi = async (id: number): Promise<void> => {
    await clientApi.delete(`/me/addresses/${id}`)
}
