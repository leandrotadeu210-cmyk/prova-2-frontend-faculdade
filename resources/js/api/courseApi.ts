import { createCrudApi } from "./createCrudApi"
import type { Course, CourseCreate, CourseUpdate } from "../types/models"

/** /courses: CRUD completo pela fábrica genérica */
export const courseApi = createCrudApi<Course, CourseCreate, CourseUpdate>("courses")
