import { Box, ChartNoAxesColumnIncreasing, Database, CreditCard, FileText, Truck, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type DepartmentStatus = 'В работе' | 'Стабильно' | 'На проверке'
export type DepartmentId = 'sales' | 'cash' | 'accounting' | 'finance' | 'logistics' | 'warehouse' | 'facilities'
export type Department = { id: DepartmentId; title: string; lead: string; icon: LucideIcon; status: DepartmentStatus; taskCount: number }
export const departments: Department[] = [
  { id: 'sales', title: 'Продажи', lead: 'РОП', icon: ChartNoAxesColumnIncreasing, status: 'В работе', taskCount: 12 },
  { id: 'cash', title: 'Касса', lead: 'Старший кассир', icon: CreditCard, status: 'Стабильно', taskCount: 3 },
  { id: 'accounting', title: 'Бухгалтерия', lead: 'Главный бухгалтер', icon: FileText, status: 'Стабильно', taskCount: 4 },
  { id: 'finance', title: 'Финансы', lead: 'Руководитель финансов', icon: Database, status: 'На проверке', taskCount: 4 },
  { id: 'logistics', title: 'Логистика', lead: 'Руководитель логистики', icon: Truck, status: 'В работе', taskCount: 6 },
  { id: 'warehouse', title: 'Склад', lead: 'Руководитель склада', icon: Box, status: 'В работе', taskCount: 8 },
  { id: 'facilities', title: 'АХО', lead: 'Руководитель АХО', icon: Wrench, status: 'Стабильно', taskCount: 2 },
]

export function dateBefore(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}
export const today = dateBefore(0).slice(0, 10)
export const money = (amount: number) => new Intl.NumberFormat('ru-RU').format(amount) + ' ₸'
export const shortDate = (value: string) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(value))

export const directorId = 'director'
export type Profile = { name: string; email: string; company: string }
export const initialProfile: Profile = {
  name: 'Александр Миронов',
  email: 'director@nexa.example',
  company: 'Nexa',
}

export type Task = { id: string; title: string; details: string; department: DepartmentId; assignee: string; due: string; done: boolean }
export const taskExamples: Record<DepartmentId, string[]> = {
  sales: ['Уточнить размерный ряд', 'Подготовить оптовое предложение', 'Связаться с покупателем', 'Подтвердить заказ'],
  cash: ['Сверить поступившие оплаты', 'Проверить кассовый отчёт', 'Уточнить назначение перевода'],
  accounting: ['Проверить отчёт', 'Подготовить акт сверки', 'Проверить накладные', 'Сверить документы поставщика'],
  finance: ['Согласовать закупку', 'Проверить бюджет отгрузок', 'Подготовить платёжный реестр', 'Уточнить сумму предоплаты'],
  logistics: ['Согласовать время доставки', 'Уточнить адрес получателя', 'Подготовить накладную', 'Проверить готовность партии'],
  warehouse: ['Пересчитать рубашки Oxford', 'Принять новую партию', 'Проверить резерв брюк', 'Собрать пиджаки'],
  facilities: ['Проверить зону выдачи', 'Заказать упаковочные материалы'],
}
export const initialTasks: Task[] = departments.flatMap(department =>
  Array.from({ length: department.taskCount }, (_, index) => {
    const samples = taskExamples[department.id]
    return {
      id: department.id + '-' + index,
      title: samples[index % samples.length] + (index < samples.length ? '' : ' · партия ' + (index + 1)),
      details: '',
      department: department.id,
      assignee: index === 0 && (department.id === 'accounting' || department.id === 'finance') ? directorId : department.id,
      due: dateBefore(-(index % 7)).slice(0, 10),
      done: false,
    }
  }),
)

export type Employee = { id: string; name: string; email: string; department: DepartmentId; role: string; active: boolean }
const names = ['Кирилл Данилов', 'Марина Белова', 'Елена Волкова', 'Роман Крылов', 'Илья Лебедев', 'Павел Орлов', 'Антон Ковалёв']
export const initialEmployees: Employee[] = departments.map((department, index) => ({
  id: department.id, name: names[index], email: department.id + '@nexa.example',
  department: department.id, role: department.lead, active: true,
}))

export const orderStatusLabels = {
  waiting: 'Ожидает оплаты', working: 'В работе', ready: 'Готов к отгрузке', shipped: 'Отгружен', cancelled: 'Отменён',
} as const
export type OrderStatus = keyof typeof orderStatusLabels
export type Order = { id: string; client: string; description: string; units: number; amount: number; date: string; status: OrderStatus }
const buyers = ['Магазин «Стиль»', 'Men’s Studio', 'Ателье «Линия»', 'Магазин «Арка»', 'Одежда оптом «Север»', 'Торговый дом «Ритм»']
const items = ['Рубашки Oxford · M, L', 'Брюки Classic · 48, 50', 'Поло Cotton · L, XL', 'Джемперы Merino · M, L', 'Пиджаки City · 48, 50', 'Джинсы Denim · 31, 32']
export const initialOrders: Order[] = Array.from({ length: 52 }, (_, index) => ({
  id: 'N-' + String(286 - index).padStart(3, '0'),
  client: buyers[index % buyers.length],
  description: items[index % items.length],
  units: 12 + (index % 8) * 6,
  amount: 72_000 + (index % 16) * 18_000,
  date: dateBefore(Math.floor(index / 2)),
  status: index < 12 ? 'waiting' : index < 32 ? 'working' : index < 38 ? 'ready' : index < 48 ? 'shipped' : 'cancelled',
}))

export type Payment = { id: string; client: string; amount: number; date: string; method: 'Перевод' | 'Наличные' }
const amounts = [260000, 420000, 375000, 360000, 650000, 280000, 515000, 240000, 310000, 360000, 480000, 570000, 700000, 610000]
export const initialPayments: Payment[] = amounts.map((amount, index) => ({
  id: 'P-' + (101 - index), client: buyers[index % buyers.length], amount,
  date: dateBefore(index < 12 ? index * 2 : index === 12 ? 42 : 84),
  method: index % 5 === 0 ? 'Наличные' : 'Перевод',
}))

export type Approval = { id: string; title: string; amount: number; date: string; status: 'На согласовании' | 'Согласовано' | 'Отклонено' }
export const initialApprovals: Approval[] = ['Закупка рубашек Oxford', 'Перевозка оптовой партии', 'Пополнение упаковки', 'Заказ образцов пиджаков'].map((title, index) => ({
  id: 'F-' + (85 - index), title, amount: 145_000 + index * 43_000, date: dateBefore(index), status: 'На согласовании',
}))

export type StockItem = { id: string; name: string; color: string; size: string; onHand: number; reserved: number }
export const initialStock: StockItem[] = [
  { id: 'OX-WHT-M', name: 'Рубашка Oxford', color: 'Белый', size: 'M', onHand: 20, reserved: 8 },
  { id: 'OX-WHT-L', name: 'Рубашка Oxford', color: 'Белый', size: 'L', onHand: 16, reserved: 4 },
  { id: 'CL-GRY-48', name: 'Брюки Classic', color: 'Серый', size: '48', onHand: 36, reserved: 18 },
  { id: 'CL-GRY-50', name: 'Брюки Classic', color: 'Серый', size: '50', onHand: 8, reserved: 8 },
  { id: 'PO-BLK-L', name: 'Поло Cotton', color: 'Чёрный', size: 'L', onHand: 65, reserved: 24 },
  { id: 'PO-BLK-XL', name: 'Поло Cotton', color: 'Чёрный', size: 'XL', onHand: 12, reserved: 10 },
  { id: 'ME-NVY-M', name: 'Джемпер Merino', color: 'Тёмно-синий', size: 'M', onHand: 42, reserved: 0 },
  { id: 'ME-NVY-L', name: 'Джемпер Merino', color: 'Тёмно-синий', size: 'L', onHand: 25, reserved: 13 },
]
