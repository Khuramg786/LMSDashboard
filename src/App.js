
import React, { Suspense, useEffect } from 'react'
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { CSpinner, useColorModes } from '@coreui/react'
import './scss/style.scss'

// Admin Dashboard Layout
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

// Public Login Page
const Login = React.lazy(() => import('./views/pages/login/Login'))

// Other Pages
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500 = React.lazy(() => import('./views/pages/page500/Page500'))

// Protected Route
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('admin_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes(
    'coreui-free-react-admin-template-theme'
  )

  const storedTheme = useSelector((state) => state.theme)

  useEffect(() => {
    const urlParams = new URLSearchParams(
      window.location.href.split('?')[1]
    )

    const theme =
      urlParams.get('theme') &&
      urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]

    if (theme) {
      setColorMode(theme)
    }

    if (isColorModeSet()) {
      return
    }

    setColorMode(storedTheme)
  }, [])

  return (
    <HashRouter>
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        <Routes>

          {/* Public Login Page */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* Error Pages */}
          <Route
            path="/404"
            element={<Page404 />}
          />

          <Route
            path="/500"
            element={<Page500 />}
          />

          {/* Complete Admin Dashboard Protected */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <DefaultLayout />
              </ProtectedRoute>
            }
          />

        </Routes>
      </Suspense>
    </HashRouter>
  )
}

export default App
