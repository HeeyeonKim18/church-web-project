import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import { ChurchInfoProvider } from './contexts/ChurchInfoContext'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import WorshipPage from './pages/WorshipPage'
import NoticesPage from './pages/NoticesPage'
import YouthPage from './pages/YouthPage'
import YouthWorshipPage from './pages/YouthWorshipPage'
import YouthEventsPage from './pages/YouthEventsPage'
import YouthGalleryPage from './pages/YouthGalleryPage'
import OfferingPage from './pages/OfferingPage'
import SeedPage from './pages/SeedPage'
import LoginPage from './pages/LoginPage'
import BulletinList from './components/BulletinList'
import PhotoGallery from './components/PhotoGallery'
import AdminUpload from './components/AdminUpload'
import SocialButtons from './components/SocialButtons'
import Footer from './components/Footer'
import ImpressumPage from './pages/ImpressumPage'
import DatenschutzPage from './pages/DatenschutzPage'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <ChurchInfoProvider>
    <BrowserRouter>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-gray-50">
        <Navbar />
        <SocialButtons />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/notices" element={<NoticesPage />} />
            <Route path="/youth" element={<YouthPage />} />
            <Route path="/youth/worship" element={<YouthWorshipPage />} />
            <Route path="/youth/events" element={<YouthEventsPage />} />
            <Route path="/youth/gallery" element={<YouthGalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/worship" element={<WorshipPage />} />
            <Route path="/bulletins" element={<BulletinList />} />
            <Route path="/gallery" element={<PhotoGallery />} />
            <Route path="/offering" element={<OfferingPage />} />
            <Route path="/impressum" element={<ImpressumPage />} />
            <Route path="/datenschutz" element={<DatenschutzPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/seed" element={<SeedPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminUpload />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
    </ChurchInfoProvider>
  )
}
