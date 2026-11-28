import { DeptPatientList } from './dental_PatientList'
import { gynecologyApi } from '../utils/api'
export default function Gyne_PatientList() { return <DeptPatientList api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
