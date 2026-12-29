import { useState } from 'react'
import type { ReactNode } from 'react'
import { dateBefore, directorId, money, orderStatusLabels, today } from './data'
import type { Approval, Department, DepartmentId, DepartmentStatus, Employee, Order, OrderStatus, Payment, StockItem, Task } from './data'
import { Button, Field, Modal, Select } from './ui'
import { useWorkspace } from './workspace'

const read = (values: FormData, key: string) => String(values.get(key) ?? '').trim()

function upsert<T extends { id: string }>(items: T[], item: T) {
  return items.some(existing => existing.id === item.id)
    ? items.map(existing => existing.id === item.id ? item : existing)
    : [item, ...items]
}

function Editor({ children, submit, action = 'Сохранить' }: {
  children: ReactNode; submit: (values: FormData) => void; action?: string
}) {
  const { setModal } = useWorkspace()
  const [error, setError] = useState('')
  return <form className="editor" onInput={() => setError('')} onSubmit={event => {
    event.preventDefault()
    const invalid = [...event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]')].find(input => !input.value.trim())
    if (invalid) {
      setError('Заполните обязательные поля.')
      invalid.focus()
      return
    }
    submit(new FormData(event.currentTarget))
    setModal(null)
  }}>
    {children}
    {error && <p role="alert" className="form-error">{error}</p>}
    <div className="modal-actions"><Button variant="secondary" onClick={() => setModal(null)}>Отмена</Button><Button type="submit">{action}</Button></div>
  </form>
}

function DepartmentField({ value }: { value: DepartmentId }) {
  const { team } = useWorkspace()
  return <Field label="Отдел"><Select name="department" defaultValue={value}>
    {team.map(department => <option value={department.id} key={department.id}>{department.title}</option>)}
  </Select></Field>
}

function TaskEditor({ task, department }: { task?: Task; department?: DepartmentId }) {
  const { employees, setTasks } = useWorkspace()
  return <Editor action={task ? 'Сохранить' : 'Создать задачу'} submit={values => {
    const next: Task = {
      id: task?.id ?? crypto.randomUUID(),
      title: read(values, 'title'),
      details: read(values, 'details'),
      department: read(values, 'department') as DepartmentId,
      assignee: read(values, 'assignee'),
      due: read(values, 'due'),
      done: read(values, 'status') === 'done',
    }
    setTasks(tasks => upsert(tasks, next))
  }}>
    <Field label="Название задачи"><input name="title" placeholder="Например, проверить резерв" defaultValue={task?.title} maxLength={120} required autoFocus /></Field>
    <Field label="Описание"><textarea name="details" rows={3} defaultValue={task?.details} /></Field>
    <div className="form-grid">
      <DepartmentField value={task?.department ?? department ?? 'sales'} />
      <Field label="Исполнитель"><Select name="assignee" defaultValue={task?.assignee ?? directorId}>
        <option value={directorId}>Генеральный директор</option>
        {employees.filter(employee => employee.active || employee.id === task?.assignee).map(employee =>
          <option key={employee.id} value={employee.id}>{employee.name}</option>,
        )}
      </Select></Field>
      <Field label="Срок"><input type="date" name="due" defaultValue={task?.due ?? today} required /></Field>
      {task && <Field label="Статус"><Select name="status" defaultValue={task.done ? 'done' : 'open'}>
        <option value="open">Открыта</option><option value="done">Выполнена</option>
      </Select></Field>}
    </div>
  </Editor>
}

function OrderEditor({ order }: { order?: Order }) {
  const { setOrders } = useWorkspace()
  return <Editor action={order ? 'Сохранить' : 'Добавить заказ'} submit={values => {
    setOrders(current => upsert(current, {
      id: order?.id ?? 'N-' + (Math.max(286, ...current.map(item => Number(item.id.slice(2)))) + 1),
      client: read(values, 'client'), description: read(values, 'description'),
      units: Number(read(values, 'units')), amount: Number(read(values, 'amount')),
      status: read(values, 'status') as OrderStatus, date: order?.date ?? dateBefore(0),
    }))
  }}>
    <Field label="Покупатель"><input name="client" required defaultValue={order?.client} autoFocus /></Field>
    <Field label="Позиции заказа"><textarea name="description" rows={2} required defaultValue={order?.description} /></Field>
    <div className="form-grid">
      <Field label="Количество, шт."><input type="number" name="units" required min={1} step={1} defaultValue={order?.units ?? 12} /></Field>
      <Field label="Сумма, ₸"><input type="number" name="amount" required min={1} step={1} defaultValue={order?.amount} /></Field>
    </div>
    <Field label="Статус"><Select name="status" defaultValue={order?.status ?? 'waiting'}>
      {Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </Select></Field>
  </Editor>
}

function EmployeeEditor({ employee }: { employee?: Employee }) {
  const { setEmployees } = useWorkspace()
  return <Editor action={employee ? 'Сохранить' : 'Добавить сотрудника'} submit={values => {
    setEmployees(current => upsert(current, {
      id: employee?.id ?? crypto.randomUUID(), name: read(values, 'name'), email: read(values, 'email'),
      department: read(values, 'department') as DepartmentId, role: read(values, 'role'), active: read(values, 'status') === 'active',
    }))
  }}>
    <Field label="Имя"><input name="name" required defaultValue={employee?.name} autoFocus /></Field>
    <Field label="Почта"><input name="email" type="email" required defaultValue={employee?.email} /></Field>
    <DepartmentField value={employee?.department ?? 'sales'} />
    <Field label="Должность"><input name="role" required defaultValue={employee?.role} /></Field>
    <Field label="Состояние"><Select name="status" defaultValue={employee?.active === false ? 'inactive' : 'active'}>
      <option value="active">Работает</option><option value="inactive">Неактивен</option>
    </Select></Field>
  </Editor>
}

function PaymentEditor({ payment }: { payment?: Payment }) {
  const { setPayments } = useWorkspace()
  return <Editor action={payment ? 'Сохранить' : 'Записать оплату'} submit={values => {
    setPayments(current => upsert(current, {
      id: payment?.id ?? 'P-' + (Math.max(101, ...current.map(item => Number(item.id.slice(2)))) + 1),
      client: read(values, 'client'), amount: Number(read(values, 'amount')),
      method: read(values, 'method') as Payment['method'], date: read(values, 'date'),
    }))
  }}>
    <Field label="Покупатель"><input name="client" required defaultValue={payment?.client} autoFocus /></Field>
    <div className="form-grid">
      <Field label="Сумма, ₸"><input name="amount" type="number" min={1} step={1} required defaultValue={payment?.amount} /></Field>
      <Field label="Дата"><input name="date" type="date" required defaultValue={payment?.date.slice(0, 10) ?? today} /></Field>
    </div>
    <Field label="Способ оплаты"><Select name="method" defaultValue={payment?.method ?? 'Перевод'}><option>Перевод</option><option>Наличные</option></Select></Field>
  </Editor>
}

function ApprovalEditor({ approval }: { approval: Approval }) {
  const { setApprovals } = useWorkspace()
  return <Editor submit={values => setApprovals(current => upsert(current, { ...approval, status: read(values, 'status') as Approval['status'] }))}>
    <p className="modal-context">{approval.title} · {money(approval.amount)}</p>
    <Field label="Решение"><Select name="status" defaultValue={approval.status}><option>На согласовании</option><option>Согласовано</option><option>Отклонено</option></Select></Field>
  </Editor>
}

function StockEditor({ item }: { item: StockItem }) {
  const { setStock } = useWorkspace()
  const [onHand, setOnHand] = useState(item.onHand)
  return <Editor submit={() => setStock(current => upsert(current, { ...item, onHand }))}>
    <p className="modal-context">{item.name} · {item.color}, {item.size}</p>
    <Field label="Количество на складе"><input type="number" min={item.reserved} name="onHand" required
      value={onHand} onChange={event => setOnHand(event.target.valueAsNumber || 0)} /></Field>
    <p className="modal-context">В резерве {item.reserved} шт. · Доступно {Math.max(0, onHand - item.reserved)} шт.</p>
  </Editor>
}

function DepartmentEditor({ department }: { department: Department }) {
  const { setTeam } = useWorkspace()
  return <Editor submit={values => setTeam(current => current.map(item => item.id === department.id
    ? { ...item, lead: read(values, 'lead'), status: read(values, 'status') as DepartmentStatus } : item))}>
    <Field label="Руководитель"><input name="lead" required defaultValue={department.lead} autoFocus /></Field>
    <Field label="Состояние"><Select name="status" defaultValue={department.status}>
      <option>В работе</option><option>Стабильно</option><option>На проверке</option>
    </Select></Field>
  </Editor>
}

export function WorkspaceModal() {
  const { modal, setModal } = useWorkspace()
  const close = () => setModal(null)
  if (!modal) return null
  switch (modal.type) {
    case 'task': return <Modal title={modal.task ? 'Редактировать задачу' : 'Создать задачу'} onClose={close}><TaskEditor task={modal.task} department={modal.department} /></Modal>
    case 'order': return <Modal title={modal.order ? 'Заказ ' + modal.order.id : 'Добавить заказ'} onClose={close}><OrderEditor order={modal.order} /></Modal>
    case 'employee': return <Modal title={modal.employee ? 'Редактировать сотрудника' : 'Добавить сотрудника'} onClose={close}><EmployeeEditor employee={modal.employee} /></Modal>
    case 'payment': return <Modal title={modal.payment ? 'Редактировать оплату' : 'Записать оплату'} onClose={close}><PaymentEditor payment={modal.payment} /></Modal>
    case 'approval': return <Modal title="Согласование заявки" onClose={close}><ApprovalEditor approval={modal.approval} /></Modal>
    case 'stock': return <Modal title="Изменить остаток" onClose={close}><StockEditor item={modal.item} /></Modal>
    case 'department': return <Modal title={modal.department.title} onClose={close}><DepartmentEditor department={modal.department} /></Modal>
    case 'delete': return <Modal title="Удалить запись?" onClose={close}>
      <p className="modal-context">«{modal.name}» будет удалена из списка.</p>
      <div className="modal-actions"><Button variant="secondary" onClick={close}>Отмена</Button>
        <Button variant="danger" onClick={() => { modal.remove(); close() }}>Удалить</Button>
      </div>
    </Modal>
  }
}
