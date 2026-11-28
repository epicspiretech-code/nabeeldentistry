import { Router } from 'express'
import hospitalRouter from './modules/routes/dental_routes'
import { createDeptRouter } from './modules/routes/dental_dept.routes'

const router = Router()

router.use('/hospital', hospitalRouter)
router.use('/:dept(dental|gynecology|aesthetic)', createDeptRouter())

export default router
