import { DeptExpenses } from './dental_Expenses'
import { gynecologyApi } from '../utils/api'
export default function Gyne_Expenses() { return <DeptExpenses api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
