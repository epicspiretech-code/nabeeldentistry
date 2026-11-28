import { DeptAppointments } from './dental_Appointments'
import { gynecologyApi } from '../utils/api'
export default function Gyne_Appointments() { return <DeptAppointments api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
