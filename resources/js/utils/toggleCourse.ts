/** Marca ou desmarca um curso na lista de ids selecionados (sem mutar o array original) */
export const toggleCourse = (selectedIds: number[], courseId: number): number[] => {
    const isSelected = selectedIds.includes(courseId)

    if (isSelected) {
        return selectedIds.filter((id) => id !== courseId)
    }

    return [...selectedIds, courseId]
}
