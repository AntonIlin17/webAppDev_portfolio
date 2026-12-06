import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'

import './index.css'
import App from './App.jsx'
import { browserCanDraw, loadEngine } from './components/portfolio/engine.js'

// Home is loaded with the app so the first screen renders at once.
import Home from './pages/Home.jsx'

// Every other page is its own chunk, fetched when it is first opened.
const About = lazy(() => import('./pages/PortfolioAbout.jsx'))
const Adventures = lazy(() => import('./pages/PortfolioAdventures.jsx'))
const Contact = lazy(() => import('./pages/PortfolioContact.jsx'))
const Projects = lazy(() => import('./pages/Projects.jsx'))
const ProjectPage = lazy(() => import('./pages/ProjectPage.jsx'))

// Every page draws with the dither renderer, so it starts loading before the first render.
if (browserCanDraw()) loadEngine().catch(() => {})

const loading = <div className="page-loader"><p>Loading…</p></div>
const page = (element) => <Suspense fallback={loading}>{element}</Suspense>

// App is the frame around every page; the matching child renders in its <Outlet />.
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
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
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
