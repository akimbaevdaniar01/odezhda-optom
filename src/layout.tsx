import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bell, ChevronDown, House, Layers2, Menu, Settings, SquareCheck, UsersRound, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import directorPhoto from './assets/director.jpg?inline'
import { directorId } from './data'
import { SearchInput } from './ui'
import { useWorkspace } from './workspace'

type NavItem = { title: string; href: string; icon: LucideIcon }
const mainNavigation: NavItem[] = [
  { title: 'Главная', href: '/', icon: House },
  { title: 'Мои задачи', href: '/tasks', icon: SquareCheck },
  { title: 'Отделы', href: '/departments', icon: Layers2 },
  { title: 'Сотрудники', href: '/employees', icon: UsersRound },
]

function Avatar() {
  const { profile } = useWorkspace()
  return <img className="avatar" src={directorPhoto} alt="" title={profile.name} />
}

function NavItemLink({ item, close }: { item: NavItem; close: () => void }) {
  const Icon = item.icon
  return <NavLink to={item.href} end={item.href === '/'} className="nav-link" title={item.title} onClick={close}>
    <Icon size={23} strokeWidth={1.75} aria-hidden="true" />
    <span>{item.title}</span>
  </NavLink>
}

function Sidebar({ open, close }: { open: boolean; close: () => void }) {
  const { team, profile } = useWorkspace()
  return <>
    {open && <button className="nav-overlay" type="button" aria-label="Закрыть навигацию" onClick={close} />}
    <aside className={'sidebar' + (open ? ' sidebar--open' : '')} id="main-sidebar" aria-label="Боковое меню">
      <div className="sidebar-top">
        <Link to="/" className="brand" onClick={close} aria-label={profile.company + ' — главная'}>
          <span className="brand-logo" aria-hidden="true" /><span className="brand-name">{profile.company}</span>
        </Link>
        <button className="icon-button nav-close" type="button" aria-label="Закрыть меню" onClick={close}><X size={22} /></button>
      </div>
      <nav className="sidebar-nav" aria-label="Основная навигация">
        <div className="side-caption">Компания</div>
        <div className="nav-group">{mainNavigation.map(item => <NavItemLink key={item.href} item={item} close={close} />)}</div>
        <div className="side-caption operations-caption">Операции</div>
        <div className="nav-group">{team.map(department => <NavItemLink key={department.id} item={{
          title: department.title, href: '/operations/' + department.id, icon: department.icon,
        }} close={close} />)}</div>
      </nav>
      <div className="sidebar-bottom">
        <NavItemLink item={{ title: 'Настройки', href: '/settings', icon: Settings }} close={close} />
        <Link to="/settings" className="sidebar-profile" title="Генеральный директор" onClick={close}>
          <Avatar /><span>Генеральный директор</span><ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  </>
}

function Header({ openSidebar, sidebarOpen }: { openSidebar: () => void; sidebarOpen: boolean }) {
  const { team, tasks, orders, profile, alerts } = useWorkspace()
  const [panel, setPanel] = useState<'search' | 'alerts' | 'profile' | null>(null)
  const [query, setQuery] = useState('')
  const controls = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const path = location.pathname
  const department = team.find(d => path === '/operations/' + d.id)
  const caption = department?.title ?? mainNavigation.find(item => item.href === path)?.title ?? (path === '/settings' ? 'Настройки' : 'Главная')
  const searchTerm = query.trim().toLocaleLowerCase('ru')
  const results = [
    ...mainNavigation.map(item => ({ title: item.title, type: 'Раздел', href: item.href })),
    ...team.map(item => ({ title: item.title, type: 'Отдел', href: '/operations/' + item.id })),
    ...tasks.filter(task => task.assignee === directorId).map(task => ({ title: task.title, type: 'Задача', href: '/tasks?q=' + encodeURIComponent(task.title) })),
    ...orders.map(order => ({ title: order.id + ' · ' + order.client, type: 'Заказ', href: '/operations/sales?q=' + encodeURIComponent(order.id) })),
  ].filter(item => item.title.toLocaleLowerCase('ru').includes(searchTerm)).slice(0, 7)

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !controls.current?.contains(event.target)) setPanel(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])

  function go(href: string) {
    setPanel(null)
    setQuery('')
    navigate(href)
  }

  return <header className="topbar">
    <div className="breadcrumb">
      <button type="button" className="icon-button nav-trigger" aria-label="Открыть меню" aria-controls="main-sidebar" aria-expanded={sidebarOpen} onClick={openSidebar}><Menu size={22} /></button>
      <Link to="/">Рабочее пространство</Link>
      <span className="breadcrumb-divider" aria-hidden="true">/</span>
      <span aria-current="page">{caption}</span>
    </div>
    <div className="header-controls" ref={controls} onKeyDown={event => {
      if (event.key === 'Escape') setPanel(null)
    }}>
      <div className="header-search">
        <form role="search" onSubmit={event => {
          event.preventDefault()
          if (searchTerm && results[0]) go(results[0].href)
        }}>
          <SearchInput aria-label="Поиск по рабочему пространству" placeholder="Поиск" value={query}
            onFocus={() => setPanel('search')} onChange={event => {
              setQuery(event.target.value)
              setPanel('search')
            }} />
        </form>
        {panel === 'search' && <div className="popover search-results">
          {results.length ? results.map(item => <button type="button" className="popover-item" key={item.href} onClick={() => go(item.href)}>
            <span>{item.title}</span><small>{item.type}</small>
          </button>) : <p>Ничего не найдено</p>}
        </div>}
      </div>
      <div className="header-popover-anchor">
        <button type="button" className="icon-button notification-button" aria-label="Уведомления" aria-expanded={panel === 'alerts'}
          onClick={() => setPanel(panel === 'alerts' ? null : 'alerts')}><Bell size={24} strokeWidth={1.85} /></button>
        {panel === 'alerts' && <div className="popover notification-menu">
          <h2>Уведомления</h2>
          {alerts.map(alert => <button type="button" className="popover-item" key={alert.href} onClick={() => go(alert.href)}>
            <span>{alert.count} {alert.label}</span><ArrowRight size={16} />
          </button>)}
        </div>}
      </div>
      <div className="header-popover-anchor">
        <button type="button" className="avatar-button" aria-label="Профиль" aria-expanded={panel === 'profile'} onClick={() => setPanel(panel === 'profile' ? null : 'profile')}><Avatar /></button>
        {panel === 'profile' && <div className="popover profile-menu">
          <h2>{profile.name}</h2><p>Генеральный директор</p>
          <button type="button" className="popover-item" onClick={() => go('/settings')}>Настройки профиля<ArrowRight size={16} /></button>
        </div>}
      </div>
    </div>
  </header>
}

export function WorkspaceLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  return <div className="workspace-layout">
    <Sidebar open={sidebarOpen} close={() => setSidebarOpen(false)} />
    <div className="workspace-main">
      <Header openSidebar={() => setSidebarOpen(true)} sidebarOpen={sidebarOpen} />
      <main className="page-content"><Outlet /></main>
    </div>
  </div>
}
