import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { directorId, money, orderStatusLabels, shortDate } from './data'
import type { DepartmentId, OrderStatus } from './data'
import { DepartmentTable } from './overview'
import { Button, DataTable, Field, PageTitle, SearchInput, Select, Status, TaskCheckbox } from './ui'
import { useWorkspace } from './workspace'

function matches(text: string, query: string) {
  return text.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))
}

function useFilters() {
  const [params, setParams] = useSearchParams()
  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return { query: params.get('q') ?? '', status: params.get('status') ?? '', change }
}

function RowActions({ label, edit, remove }: { label: string; edit: () => void; remove?: () => void }) {
  return <div className="row-actions">
    <button type="button" className="icon-button" aria-label={'Редактировать ' + label} onClick={edit}><Pencil size={17} /></button>
    {remove && <button type="button" className="icon-button" aria-label={'Удалить ' + label} onClick={remove}><Trash2 size={17} /></button>}
  </div>
}

function Toolbar({ query, onSearch, placeholder, children }: {
  query: string; onSearch: (value: string) => void; placeholder: string; children?: React.ReactNode
}) {
  return <div className="toolbar">
    <SearchInput placeholder={placeholder} aria-label={placeholder} value={query} onChange={event => onSearch(event.target.value)} />
    {children}
  </div>
}

export function TasksPage({ department }: { department?: DepartmentId }) {
  const { tasks, team, employees, setTasks, toggleTask, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const rows = tasks.filter(task =>
    (department ? task.department === department : task.assignee === directorId) &&
    matches(task.title, query) && (!status || task.done === (status === 'done')),
  )
  return <>
    <PageTitle title={department ? 'АХО' : 'Мои задачи'} subtitle={department ? 'Задачи отдела' : undefined}
      actions={<Button onClick={() => setModal({ type: 'task', department })}><Plus size={20} />Создать задачу</Button>} />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Поиск задач">
      <Select aria-label="Статус задач" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все статусы</option><option value="open">Открытые</option><option value="done">Выполненные</option>
      </Select>
    </Toolbar>
    <DataTable label="Задачи" rows={rows} columns={[
      { title: 'Задача', render: task => <TaskCheckbox title={task.title} done={task.done} toggle={() => toggleTask(task.id)} /> },
      { title: 'Отдел', render: task => team.find(item => item.id === task.department)?.title },
      { title: 'Исполнитель', render: task => task.assignee === directorId ? 'Генеральный директор' : employees.find(item => item.id === task.assignee)?.name ?? '—' },
      { title: 'Срок', render: task => shortDate(task.due) },
      { title: 'Статус', render: task => <Status tone={task.done ? 'green' : 'neutral'}>{task.done ? 'Выполнена' : 'Открыта'}</Status> },
      { title: 'Действия', render: task => <RowActions label={task.title} edit={() => setModal({ type: 'task', task })} remove={() => setModal({
        type: 'delete', name: task.title, remove: () => setTasks(current => current.filter(item => item.id !== task.id)),
      })} /> },
    ]} />
  </>
}

export function DepartmentsPage() {
  const { team, setModal } = useWorkspace()
  const [selected, setSelected] = useState<DepartmentId>('sales')
  const department = team.find(item => item.id === selected)!
  return <>
    <PageTitle title="Отделы" subtitle="Структура компании" />
    <div className="toolbar">
      <Select value={selected} aria-label="Отдел для редактирования" onChange={event => setSelected(event.target.value as DepartmentId)}>
        {team.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </Select>
      <Button variant="secondary" onClick={() => setModal({ type: 'department', department })}><Pencil size={17} />Редактировать отдел</Button>
    </div>
    <DepartmentTable />
  </>
}

export function EmployeesPage() {
  const { employees, team, setEmployees, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const rows = employees.filter(employee => matches(employee.name + ' ' + employee.email, query) && (!status || employee.department === status))
  return <>
    <PageTitle title="Сотрудники" actions={<Button onClick={() => setModal({ type: 'employee' })}><Plus size={20} />Добавить сотрудника</Button>} />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Имя или почта">
      <Select aria-label="Фильтр по отделу" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все отделы</option>{team.map(department => <option key={department.id} value={department.id}>{department.title}</option>)}
      </Select>
    </Toolbar>
    <DataTable label="Сотрудники" rows={rows} columns={[
      { title: 'Имя', render: employee => <button className="text-button" type="button" onClick={() => setModal({ type: 'employee', employee })}>{employee.name}</button> },
      { title: 'Отдел', render: employee => team.find(department => department.id === employee.department)?.title },
      { title: 'Должность', render: employee => employee.role },
      { title: 'Почта', render: employee => employee.email },
      { title: 'Состояние', render: employee => <Status tone={employee.active ? 'green' : 'neutral'}>{employee.active ? 'Работает' : 'Неактивен'}</Status> },
      { title: 'Действия', render: employee => <RowActions label={employee.name} edit={() => setModal({ type: 'employee', employee })} remove={() => setModal({
        type: 'delete', name: employee.name, remove: () => setEmployees(current => current.filter(item => item.id !== employee.id)),
      })} /> },
    ]} />
  </>
}

const orderTones: Record<OrderStatus, 'green' | 'yellow' | 'neutral' | 'blue'> = {
  waiting: 'yellow', working: 'blue', ready: 'green', shipped: 'green', cancelled: 'neutral',
}

function OrdersPage({ logistics = false }: { logistics?: boolean }) {
  const { orders, setOrders, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const availableStatuses = (Object.keys(orderStatusLabels) as OrderStatus[]).filter(item => !logistics || item === 'ready' || item === 'shipped')
  const rows = orders.filter(order => availableStatuses.includes(order.status) &&
    matches([order.id, order.client, order.description].join(' '), query) && (!status || order.status === status))
  return <>
    <PageTitle title={logistics ? 'Логистика' : 'Продажи'} subtitle={logistics ? 'Заказы к отправке и журнал отгрузок' : 'Оптовые заказы'}
      actions={!logistics && <Button onClick={() => setModal({ type: 'order' })}><Plus size={20} />Добавить заказ</Button>} />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Номер заказа, покупатель или товар">
      <Select aria-label="Статус заказов" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все статусы</option>{availableStatuses.map(item => <option key={item} value={item}>{orderStatusLabels[item]}</option>)}
      </Select>
    </Toolbar>
    <DataTable label="Заказы" rows={rows} columns={[
      { title: 'Заказ', render: order => <button type="button" className="text-button" onClick={() => setModal({ type: 'order', order })}>{order.id}</button> },
      { title: 'Покупатель', render: order => order.client },
      { title: 'Позиции', render: order => order.description },
      { title: 'Единиц', render: order => order.units },
      { title: 'Сумма', render: order => money(order.amount) },
      { title: 'Статус', render: order => <Status tone={orderTones[order.status]}>{orderStatusLabels[order.status]}</Status> },
      { title: 'Действия', render: order => logistics && order.status === 'ready'
        ? <Button variant="secondary" className="button--small" onClick={() => setOrders(current => current.map(item => item.id === order.id ? { ...item, status: 'shipped' } : item))}>Отгрузить</Button>
        : <RowActions label={'заказ ' + order.id} edit={() => setModal({ type: 'order', order })} remove={logistics ? undefined : () => setModal({
          type: 'delete', name: 'Заказ ' + order.id, remove: () => setOrders(current => current.filter(item => item.id !== order.id)),
        })} /> },
    ]} />
  </>
}

function PaymentsPage({ accounting = false }: { accounting?: boolean }) {
  const { payments, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const rows = payments.filter(payment => matches(payment.id + ' ' + payment.client, query) && (!status || payment.method === status))
  return <>
    <PageTitle title={accounting ? 'Бухгалтерия' : 'Касса'} subtitle={accounting ? 'Журнал поступлений' : 'Оплаты от покупателей'}
      actions={!accounting && <Button onClick={() => setModal({ type: 'payment' })}><Plus size={20} />Записать оплату</Button>} />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Поиск платежей">
      <Select aria-label="Способ оплаты" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все способы оплаты</option><option>Перевод</option><option>Наличные</option>
      </Select>
    </Toolbar>
    <DataTable label="Оплаты" rows={rows} columns={[
      { title: 'Операция', render: payment => payment.id },
      { title: 'Покупатель', render: payment => payment.client },
      { title: 'Дата', render: payment => shortDate(payment.date) },
      { title: 'Способ', render: payment => payment.method },
      { title: 'Сумма', render: payment => money(payment.amount) },
      ...(!accounting ? [{ title: 'Действия', render: (payment: (typeof payments)[number]) => <RowActions label={'оплату ' + payment.id} edit={() => setModal({ type: 'payment', payment })} /> }] : []),
    ]} />
  </>
}

function FinancePage() {
  const { approvals, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const rows = approvals.filter(approval => matches(approval.title, query) &&
    (!status || approval.status === (status === 'pending' ? 'На согласовании' : status)),
  )
  return <>
    <PageTitle title="Финансы" subtitle="Заявки на согласование" />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Поиск по названию заявки">
      <Select aria-label="Статус заявки" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все статусы</option><option value="pending">На согласовании</option><option>Согласовано</option><option>Отклонено</option>
      </Select>
    </Toolbar>
    <DataTable label="Согласования" rows={rows} columns={[
      { title: 'Заявка', render: approval => <button type="button" className="text-button" onClick={() => setModal({ type: 'approval', approval })}>{approval.title}</button> },
      { title: 'Дата', render: approval => shortDate(approval.date) },
      { title: 'Сумма', render: approval => money(approval.amount) },
      { title: 'Состояние', render: approval => <Status tone={approval.status === 'На согласовании' ? 'yellow' : approval.status === 'Согласовано' ? 'green' : 'neutral'}>{approval.status}</Status> },
      { title: 'Действия', render: approval => <Button variant="secondary" className="button--small" onClick={() => setModal({ type: 'approval', approval })}>Рассмотреть</Button> },
    ]} />
  </>
}

function WarehousePage() {
  const { stock, setModal } = useWorkspace()
  const { query, status, change } = useFilters()
  const rows = stock.filter(item => matches([item.id, item.name, item.color, item.size].join(' '), query) &&
    (!status || (status === 'available' ? item.onHand > item.reserved : item.onHand === item.reserved)),
  )
  return <>
    <PageTitle title="Склад" subtitle="Остатки по моделям, цветам и размерам" />
    <Toolbar query={query} onSearch={query => change('q', query)} placeholder="Артикул, модель или размер">
      <Select aria-label="Наличие товара" value={status} onChange={event => change('status', event.target.value)}>
        <option value="">Все остатки</option><option value="available">В наличии</option><option value="zero">Нет в наличии</option>
      </Select>
    </Toolbar>
    <DataTable label="Складские остатки" rows={rows} columns={[
      { title: 'Артикул', render: item => item.id },
      { title: 'Модель', render: item => item.name },
      { title: 'Цвет', render: item => item.color },
      { title: 'Размер', render: item => item.size },
      { title: 'На складе', render: item => item.onHand },
      { title: 'Резерв', render: item => item.reserved },
      { title: 'Доступно', render: item => <Status tone={item.onHand - item.reserved > 0 ? 'green' : 'yellow'}>{item.onHand - item.reserved}</Status> },
      { title: 'Действия', render: item => <Button className="button--small" variant="secondary" onClick={() => setModal({ type: 'stock', item })}>Изменить остаток</Button> },
    ]} />
  </>
}

export function OperationsPage() {
  const { department } = useParams()
  switch (department) {
    case 'sales': return <OrdersPage />
    case 'cash': return <PaymentsPage />
    case 'accounting': return <PaymentsPage accounting />
    case 'finance': return <FinancePage />
    case 'logistics': return <OrdersPage logistics />
    case 'warehouse': return <WarehousePage />
    case 'facilities': return <TasksPage department="facilities" />
    default: return <NotFound />
  }
}

export function SettingsPage() {
  const { profile, setProfile } = useWorkspace()
  const [saved, setSaved] = useState(false)
  return <>
    <PageTitle title="Настройки" subtitle="Профиль и рабочее пространство" />
    <form className="settings-form" onInput={() => setSaved(false)} onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      setProfile({ name: String(values.get('name')).trim(), email: String(values.get('email')).trim(), company: String(values.get('company')).trim() })
      setSaved(true)
    }}>
      <Field label="Имя"><input name="name" required defaultValue={profile.name} /></Field>
      <Field label="Рабочая почта"><input name="email" type="email" required defaultValue={profile.email} /></Field>
      <Field label="Название компании"><input name="company" required defaultValue={profile.company} /></Field>
      <div className="save-row"><Button type="submit"><Save size={18} />Сохранить</Button>{saved && <span role="status">Изменения сохранены</span>}</div>
    </form>
  </>
}

export function NotFound() {
  const navigate = useNavigate()
  return <PageTitle title="Раздел не найден" actions={<Button onClick={() => navigate('/')}>На главную</Button>} />
}
