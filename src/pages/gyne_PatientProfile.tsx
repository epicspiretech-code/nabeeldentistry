import { DeptPatientProfile } from './dental_PatientProfile'
import { gynecologyApi } from '../utils/api'
export default function Gyne_PatientProfile() { return <DeptPatientProfile api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
