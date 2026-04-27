import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import TripResult from './pages/TripResult'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/trip" element={<TripResult />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
