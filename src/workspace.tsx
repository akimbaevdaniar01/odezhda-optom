import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { departments, initialApprovals, initialEmployees, initialOrders, initialPayments, initialProfile, initialStock, initialTasks } from './data'
import type { Approval, Department, DepartmentId, Employee, Order, Payment, StockItem, Task } from './data'

export type ModalState =
  | { type: 'task'; task?: Task; department?: DepartmentId }
  | { type: 'order'; order?: Order }
  | { type: 'employee'; employee?: Employee }
  | { type: 'payment'; payment?: Payment }
  | { type: 'approval'; approval: Approval }
  | { type: 'stock'; item: StockItem }
  | { type: 'department'; department: Department }
  | { type: 'delete'; name: string; remove: () => void }

function useWorkspaceState() {
  const [tasks, setTasks] = useState(initialTasks)
  const [orders, setOrders] = useState(initialOrders)
  const [employees, setEmployees] = useState(initialEmployees)
  const [payments, setPayments] = useState(initialPayments)
  const [approvals, setApprovals] = useState(initialApprovals)
  const [stock, setStock] = useState(initialStock)
  const [team, setTeam] = useState(departments)
  const [profile, setProfile] = useState(initialProfile)
  const [modal, setModal] = useState<ModalState | null>(null)

  function toggleTask(id: string) {
    setTasks(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task))
  }

  const alerts = [
    { count: orders.filter(order => order.status === 'waiting').length, label: 'заказов ожидают оплаты', department: 'Продажи', href: '/operations/sales?status=waiting' },
    { count: orders.filter(order => order.status === 'ready').length, label: 'заказов готовы к отгрузке', department: 'Логистика', href: '/operations/logistics?status=ready' },
    { count: approvals.filter(approval => approval.status === 'На согласовании').length, label: 'заявки на согласовании', department: 'Финансы', href: '/operations/finance?status=pending' },
  ]

  return {
    tasks, setTasks, orders, setOrders, employees, setEmployees, payments, setPayments,
    approvals, setApprovals, stock, setStock, team, setTeam, profile, setProfile, modal, setModal,
    toggleTask, alerts,
  }
}

const WorkspaceContext = createContext<ReturnType<typeof useWorkspaceState> | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspaceState()
  return <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext)
  if (!workspace) throw new Error('WorkspaceProvider is required')
  return workspace
}
