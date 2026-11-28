import { DeptDoctors } from './dental_Doctors'
import { gynecologyApi } from '../utils/api'
export default function Gyne_Doctors() { return <DeptDoctors api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
