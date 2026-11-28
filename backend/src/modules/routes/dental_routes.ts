import { Router } from 'express'
import sharedRoutes from './dental_shared.routes'

const router = Router()

router.use('/', sharedRoutes)

export default router
