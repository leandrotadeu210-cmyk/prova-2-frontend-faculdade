import express, { Router } from 'express'
import fileUpload from 'express-fileupload'

import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import InternalOnlyMiddleware from '../app/Http/Middlewares/InternalOnlyMiddleware.js'

import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import RegisterController from '../app/Http/Controllers/Auth/RegisterController.js'
import ListUsersController from '../app/Http/Controllers/Users/ListUsersController.js'
import ShowUserController from '../app/Http/Controllers/Users/ShowUserController.js'
import ShowMeController from '../app/Http/Controllers/Me/ShowMeController.js'
import UpdateMeController from '../app/Http/Controllers/Me/UpdateMeController.js'
import DeleteMeController from '../app/Http/Controllers/Me/DeleteMeController.js'
import UploadPictureController from '../app/Http/Controllers/Me/UploadPictureController.js'
import ShowPictureController from '../app/Http/Controllers/Me/ShowPictureController.js'
import ListAddressesController from '../app/Http/Controllers/Addresses/ListAddressesController.js'
import CreateAddressController from '../app/Http/Controllers/Addresses/CreateAddressController.js'
import UpdateAddressController from '../app/Http/Controllers/Addresses/UpdateAddressController.js'
import DeleteAddressController from '../app/Http/Controllers/Addresses/DeleteAddressController.js'
import ListCoursesController from '../app/Http/Controllers/Courses/ListCoursesController.js'
import ShowCourseController from '../app/Http/Controllers/Courses/ShowCourseController.js'
import CreateCourseController from '../app/Http/Controllers/Courses/CreateCourseController.js'
import UpdateCourseController from '../app/Http/Controllers/Courses/UpdateCourseController.js'
import DeleteCourseController from '../app/Http/Controllers/Courses/DeleteCourseController.js'
import ListMyCoursesController from '../app/Http/Controllers/Enrollments/ListMyCoursesController.js'
import EnrollController from '../app/Http/Controllers/Enrollments/EnrollController.js'
import UnenrollController from '../app/Http/Controllers/Enrollments/UnenrollController.js'
import RoomMessagesController from '../app/Http/Controllers/Enrollments/RoomMessagesController.js'
import SearchUsersController from '../app/Http/Controllers/Search/SearchUsersController.js'
import MetricsController from '../app/Http/Controllers/System/MetricsController.js'
import HealthController from '../app/Http/Controllers/System/HealthController.js'
import NotFoundController from '../app/Http/Controllers/System/NotFoundController.js'

/**
 * Rotas da API. O navegador chama /api/...; o Nginx tira o prefixo /api e repassa para cá.
 */
const router = Router()

router.use(MetricsMiddleware)

/** Internas: Prometheus (pela data-network) e healthcheck */
router.get('/metrics', InternalOnlyMiddleware, MetricsController)
router.get('/health', HealthController)

router.use(ParseCookiesMiddleware)
router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }))

/** Públicas: as ÚNICAS sem token */
router.post('/login', LoginController)
router.post('/users', RegisterController)

/** Daqui para baixo, tudo exige o cookie auth_token (um único AuthMiddleware) */
router.use(AuthMiddleware)

router.get('/users', ListUsersController)
router.get('/users/:id', ShowUserController)

/** API contextual: o usuário vem SÓ do token, nunca da URL ou do corpo */
router.get('/me', ShowMeController)
router.put('/me', UpdateMeController)
router.delete('/me', DeleteMeController)
router.post('/me/picture', UploadPictureController)
router.get('/me/picture', ShowPictureController)

router.get('/me/addresses', ListAddressesController)
router.post('/me/addresses', CreateAddressController)
router.put('/me/addresses/:id', UpdateAddressController)
router.delete('/me/addresses/:id', DeleteAddressController)

router.get('/me/courses', ListMyCoursesController)
router.post('/me/courses', EnrollController)
router.delete('/me/courses/:id', UnenrollController)
router.get('/me/courses/:id/messages', RoomMessagesController)

router.get('/courses', ListCoursesController)
router.get('/courses/:id', ShowCourseController)
router.post('/courses', CreateCourseController)
router.put('/courses/:id', UpdateCourseController)
router.delete('/courses/:id', DeleteCourseController)

router.get('/search/users', SearchUsersController)

router.use(NotFoundController)

export default router
