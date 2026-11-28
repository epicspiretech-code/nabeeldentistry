import { DeptDashboard } from './dental_Dashboard'
import { gynecologyApi } from '../utils/api'
export default function Gyne_Dashboard() { return <DeptDashboard api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
