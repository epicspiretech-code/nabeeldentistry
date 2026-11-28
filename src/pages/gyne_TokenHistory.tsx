import { DeptTokenHistory } from './dental_TokenHistory'
import { gynecologyApi } from '../utils/api'
export default function Gyne_TokenHistory() { return <DeptTokenHistory api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
