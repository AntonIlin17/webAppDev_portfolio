import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'

import './index.css'
import App from './App.jsx'
import { browserCanDraw, loadEngine } from './components/portfolio/engine.js'
import { lazyWithReload, reloadOnce } from './components/portfolio/reloadOnce.js'

// Home and the error screen are loaded with the app: the first screen renders at once,
// and the error screen is there when nothing else can be fetched.
import Home from './pages/Home.jsx'
import ErrorScreen from './pages/ErrorScreen.jsx'

// Every other page is its own chunk, fetched when it is first opened. If a new build has
// replaced that chunk since the tab was opened, the page is loaded again, once.
const About = lazyWithReload(() => import('./pages/PortfolioAbout.jsx'))
const Adventures = lazyWithReload(() => import('./pages/PortfolioAdventures.jsx'))
const Contact = lazyWithReload(() => import('./pages/PortfolioContact.jsx'))
const Projects = lazyWithReload(() => import('./pages/Projects.jsx'))
const ProjectPage = lazyWithReload(() => import('./pages/ProjectPage.jsx'))

// Vite announces every file it could not fetch, whichever import asked for it.
window.addEventListener('vite:preloadError', () => { reloadOnce() })

// Every page draws with the dither renderer, so it starts loading before the first render.
if (browserCanDraw()) loadEngine().catch(() => {})

const loading = <div className="page-loader"><p>Loading…</p></div>
const page = (element) => <Suspense fallback={loading}>{element}</Suspense>

// App is the frame around every page; the matching child renders in its <Outlet />.
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    // If the frame itself fails, the error screen stands on its own.
    errorElement: <ErrorScreen alone />,
    children: [
      {
        // A page that fails gives its place to the error screen; the frame around it stays.
        errorElement: <ErrorScreen />,
        children: [
          { index: true, element: <Home /> },
          { path: 'about', element: page(<About />) },
          { path: 'adventures', element: page(<Adventures />) },
          { path: 'contact', element: page(<Contact />) },
          { path: 'projects', element: page(<Projects />) },
          { path: 'projects/:slug', element: page(<ProjectPage />) },
          // Education used to be a page of its own. It is now a section of About.
          { path: 'education', element: <Navigate to="/about#education" replace /> },
          // The contact form used to be a page of its own. It is now part of Contact.
          { path: 'contact/form', element: <Navigate to="/contact" replace /> },
          // Any other address, including pages that no longer exist, goes home.
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
