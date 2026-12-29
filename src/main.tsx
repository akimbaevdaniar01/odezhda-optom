import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import { WorkspaceLayout } from './layout'
import { WorkspaceModal } from './modal-forms'
import { Overview } from './overview'
import { DepartmentsPage, EmployeesPage, NotFound, OperationsPage, SettingsPage, TasksPage } from './pages'
import { WorkspaceProvider } from './workspace'
import './styles.css'

const Router = import.meta.env.VITE_NEXA_STANDALONE === '1' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <WorkspaceProvider>
        <Routes>
          <Route element={<WorkspaceLayout />}>
            <Route index element={<Overview />} />
            <Route path="tasks" element={<TasksPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="operations/:department" element={<OperationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <WorkspaceModal />
      </WorkspaceProvider>
    </Router>
  </StrictMode>,
)
