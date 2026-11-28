import { DeptTokenGenerator } from './dental_TokenGenerator'
import { gynecologyApi } from '../utils/api'
export default function Gyne_TokenGenerator() { return <DeptTokenGenerator api={gynecologyApi} deptName="Gynecology" basePath="/hospital/gynecology" accent="rose" /> }
