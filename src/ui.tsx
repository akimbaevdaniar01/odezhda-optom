import { useEffect, useRef } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger'
}) {
  return <button type="button" className={'button button--' + variant + ' ' + className} {...props} />
}

export function Select({ children, className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <div className={'select ' + className}>
    <select {...props}>{children}</select>
    <ChevronDown size={17} aria-hidden="true" />
  </div>
}

export function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <label className="search-input">
    <Search size={20} aria-hidden="true" />
    <input type="search" {...props} />
  </label>
}

export function Status({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'yellow' | 'neutral' | 'blue' }) {
  return <span className={'status status--' + tone}>{children}</span>
}

type Column<T> = { title: string; render: (row: T) => ReactNode; className?: string }

export function DataTable<T extends { id: string }>({ rows, columns, label, empty = 'Ничего не найдено' }: {
  rows: T[]; columns: Column<T>[]; label: string; empty?: string
}) {
  return <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
    <table className="data-table" aria-label={label}>
      <thead><tr>{columns.map(column =>
        <th key={column.title} className={column.className} scope="col">{column.title}</th>,
      )}</tr></thead>
      <tbody>{rows.length ? rows.map(row =>
        <tr key={row.id}>{columns.map(column =>
          <td key={column.title} className={column.className}>{column.render(row)}</td>,
        )}</tr>,
      ) : <tr><td className="empty" colSpan={columns.length}>{empty}</td></tr>}</tbody>
    </table>
  </div>
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return <div className="page-title">
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    {actions && <div className="page-actions">{actions}</div>}
  </div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onCancel={event => {
    event.preventDefault()
    onClose()
  }} onClick={event => {
    if (event.target === event.currentTarget) onClose()
  }}>
    <div className="modal-inner">
      <div className="modal-header">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="icon-button" aria-label="Закрыть окно" onClick={onClose}><X size={21} /></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function TaskCheckbox({ title, done, toggle }: { title: string; done: boolean; toggle: () => void }) {
  return <label className={'task-checkbox' + (done ? ' task-checkbox--done' : '')}>
    <input type="checkbox" checked={done} onChange={toggle} />
    <span>{title}</span>
  </label>
}
