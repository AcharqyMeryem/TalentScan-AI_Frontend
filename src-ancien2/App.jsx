import { Link, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Candidates from './pages/Candidates.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jobs from './pages/Jobs.jsx'
import Upload from './pages/Upload.jsx'

function NotFound() {
  return (
    <div className="card mx-auto max-w-xl text-center">
      <h1 className="text-2xl font-bold">Page introuvable</h1>
      <Link to="/" className="btn-main mt-4">Revenir au tableau de bord</Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="upload" element={<Upload />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
