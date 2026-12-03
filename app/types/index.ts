export type UserRole = 'super_admin' | 'ministry_admin' | 'rural_admin' | string

export interface JwtPayload {
  id: number | string
  name?: string
  username?: string
  lastName?: string
  phone?: string
  email?: string
  role: UserRole
  profile?: string
  title?: string
  pid?: number | string
  province_title?: string
  [key: string]: unknown
}

export interface LoginCredentials {
  user_name: string
  password: string
}

export interface PaginatedResponse<T = Record<string, any>> {
  count?: number
  rows: T[]
}

export interface UploadResponse {
  url: string
}

export interface UserRecord {
  id: number | string
  name?: string
  lastName?: string
  user_name?: string
  username?: string
  profile?: string
  phone?: string
  email?: string
  status?: string | number
  role?: UserRole
  position?: string
  password?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface MinistryRecord {
  id: number | string
  ministry_title?: string
  title?: string
  profile?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface ProvinceRecord {
  id: number | string
  province_title?: string
  title?: string
  profile?: string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface DepartmentRecord {
  id: number | string
  title?: string
  department_title?: string
  ministry_id?: number | string
  province_id?: number | string
  department_organization_id?: number | string
  rarul_department_id?: number | string
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

export interface EmployeeRecord {
  id?: number | string
  name?: string
  lastName?: string
  position?: string
  from_db_id?: number | string
  gender?: string
  phone?: string
  status?: string | number
  createdAt?: string
  [key: string]: any
}

export interface DataTableHeader {
  title: string
  key: string
  align?: 'start' | 'center' | 'end'
  sortable?: boolean
  width?: string | number
}

export interface NavItem {
  icon: string
  title: string
  to?: string
  activePrefix?: string
  children?: NavItem[]
  component?: 'rural-nav'
}

export interface NavSection {
  section?: string
  items: NavItem[]
}
