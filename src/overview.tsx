import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { dateBefore, directorId, money } from './data'
import { Button, DataTable, PageTitle, Select, Status, TaskCheckbox } from './ui'
import { useWorkspace } from './workspace'

function DashboardMetric({ label, value }: { label: string; value: string | number }) {
  return <div className="metric"><dt>{label}</dt><dd>{value}</dd></div>
}

export function DepartmentTable() {
  const { team, tasks } = useWorkspace()
  return <DataTable label="Состояние отделов" rows={team} columns={[
    { title: 'Отдел', render: department => {
      const Icon = department.icon
      return <Link className="department-link" to={'/operations/' + department.id}><Icon size={23} strokeWidth={1.8} />{department.title}</Link>
    } },
    { title: 'Руководитель', render: department => department.lead },
    { title: 'Открытые задачи', render: department => tasks.filter(task => task.department === department.id && !task.done).length },
    { title: 'Состояние', render: department => <Status tone={department.status === 'На проверке' ? 'yellow' : 'green'}>{department.status}</Status> },
  ]} />
}

export function Overview() {
  const { orders, payments, approvals, alerts, tasks, toggleTask, setModal } = useWorkspace()
  const [period, setPeriod] = useState(30)
  const cutoff = dateBefore(period).slice(0, 10)
  const inPeriod = (date: string) => date.slice(0, 10) >= cutoff
  const periodOrders = orders.filter(order => inPeriod(order.date))
  const received = payments.filter(payment => inPeriod(payment.date)).reduce((sum, payment) => sum + payment.amount, 0)
  const paymentTotal = received >= 1_000_000
    ? new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(received / 1_000_000) + ' млн ₸'
    : money(received)
  const personalTasks = tasks.filter(task => task.assignee === directorId)

  return <div className="overview">
    <PageTitle title="Обзор компании" subtitle="Состояние работы всех отделов" actions={<>
      <Select className="period-select" aria-label="Период обзора" value={period} onChange={event => setPeriod(Number(event.target.value))}>
        <option value={7}>Последние 7 дней</option>
        <option value={30}>Последние 30 дней</option>
        <option value={90}>Последние 90 дней</option>
      </Select>
      <Button onClick={() => setModal({ type: 'task' })}><Plus size={23} strokeWidth={1.85} />Создать задачу</Button>
    </>} />
    <dl className="metrics" aria-label="Показатели компании">
      <DashboardMetric label="Получено оплат" value={paymentTotal} />
      <DashboardMetric label="Заказы в работе" value={periodOrders.filter(order => ['waiting', 'working', 'ready'].includes(order.status)).length} />
      <DashboardMetric label="Готовы к отгрузке" value={periodOrders.filter(order => order.status === 'ready').length} />
      <DashboardMetric label="На согласовании" value={approvals.filter(approval => approval.status === 'На согласовании' && inPeriod(approval.date)).length} />
    </dl>

    <div className="overview-columns">
      <section className="departments-overview" aria-labelledby="departments-title">
        <div className="section-heading">
          <h2 id="departments-title">Отделы</h2>
          <Link className="structure-link" to="/departments">Структура компании <ArrowUpRight size={18} strokeWidth={1.9} /></Link>
        </div>
        <DepartmentTable />
      </section>

      <aside className="attention-column">
        <section className="attention" aria-labelledby="attention-title">
          <h2 id="attention-title">Требуют внимания</h2>
          <div className="attention-list">{alerts.map(alert => <Link key={alert.href} to={alert.href} className="attention-link">
            <span><strong>{alert.count} {alert.label}</strong><small>{alert.department}</small></span>
            <ArrowRight size={21} strokeWidth={1.7} aria-hidden="true" />
          </Link>)}</div>
        </section>
        <section className="personal-tasks" aria-labelledby="my-tasks-title">
          <h2 id="my-tasks-title">Мои задачи</h2>
          <div className="task-list">
            {personalTasks.length ? personalTasks.map(task => <TaskCheckbox key={task.id} title={task.title} done={task.done} toggle={() => toggleTask(task.id)} />)
              : <p className="empty">Задач пока нет</p>}
          </div>
        </section>
      </aside>
    </div>
  </div>
}
