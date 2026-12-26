import { Link, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import CandidateDetail from './pages/CandidateDetail.jsx'
import Candidates from './pages/Candidates.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jobs from './pages/Jobs.jsx'
import Ranking from './pages/Ranking.jsx'
import Upload from './pages/Upload.jsx'

function NotFound() {
  return (
      <main className="px-6 py-8 md:px-8">
        <h1 className="text-3xl font-bold">Page introuvable</h1>
        <p className="mt-2"><Link to="/" className="font-semibold underline">Revenir au tableau de bord</Link></p>
      </main>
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
          <Route path="candidates/:id" element={<CandidateDetail />} />
          <Route path="ranking" element={<Ranking />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
  )
}