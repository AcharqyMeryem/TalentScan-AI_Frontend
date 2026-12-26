import { Link, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Interviews from './pages/Interviews.jsx'
import JobEditor from './pages/JobEditor.jsx'
import Offer from './pages/Offer.jsx'
import Offers from './pages/Offers.jsx'

function NotFound() {
  return (
    <div className="glass mx-auto max-w-xl p-8 text-center">
      <h1>Page introuvable</h1>
      <Link to="/" className="btn-main mt-5">Revenir aux offres</Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Offers />} />
        <Route path="offres/nouvelle" element={<JobEditor />} />
        <Route path="offres/:id" element={<Offer />} />
        <Route path="offres/:id/modifier" element={<JobEditor />} />
        <Route path="entretiens" element={<Interviews />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
