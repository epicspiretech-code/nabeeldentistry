import { DeptDepartments } from './dental_Departments'
import { gynecologyApi } from '../utils/api'
export default function Gyne_Departments() { return <DeptDepartments api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
