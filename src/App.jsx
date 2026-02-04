import "./App.css"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Navbar } from "./components/layout/Navbar"
import { Footer } from "./components/layout/Footer"
import { About } from "./components/sections/About"
import { Projects } from "./components/sections/Projects"
import { TrustedCompanies } from "./components/sections/TrustedCompanies"
import { LactiLogInfo } from "./pages/LactiLogInfo"
import { AppPreciosInfo } from "./pages/AppPreciosInfo"
import { AppLectoresInfo } from "./pages/AppLectoresInfo"
import { MharnesInfo } from "./pages/MharnesInfo"
import { DonEmilioCVsInfo } from "./pages/DonEmilioCVsInfo"
import { NoxInfo } from "./pages/NoxInfo"
import { CompanyDetail } from "./pages/CompanyDetail"
import { FloatingControls } from "./components/common/FloatingControls"

function App() {

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={
          <>
            <About />
            <Projects />
            <TrustedCompanies />
          </>
        } />
        <Route path="/projects/lactilog" element={<LactiLogInfo />} />
        <Route path="/projects/app-precios-info" element={<AppPreciosInfo />} />
        <Route path="/projects/app-lectores-info" element={<AppLectoresInfo />} />
        <Route path="/projects/mharnes-info" element={<MharnesInfo />} />
        <Route path="/projects/don-emilio-cvs-info" element={<DonEmilioCVsInfo />} />
        <Route path="/projects/nox-info" element={<NoxInfo />} />
        <Route path="/companies/:id" element={<CompanyDetail />} />
      </Routes>
      <FloatingControls />
      <Footer />
    </>
  )
}

export default App
