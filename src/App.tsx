import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import IntroduceYourselfPage from './features/lesson/IntroduceYourselfPage'
import HomePage from './features/home/HomePage'
import MyBatchPage from './features/my-batch/MyBatchPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/my-batch" element={<MyBatchPage />} />
        <Route path="/my-batch/introduce-yourself" element={<IntroduceYourselfPage />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
