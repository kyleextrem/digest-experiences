import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Dinners from './pages/Dinners';
import Events from './pages/Events';
import ExperienceDetail from './pages/ExperienceDetail';
import Explore from './pages/Explore';
import Past from './pages/Past';
import PastRecap from './pages/PastRecap';
import Partner from './pages/Partner';
import GetInvolved from './pages/GetInvolved';
import ConfirmInterest from './pages/ConfirmInterest';
import ManageInterests from './pages/ManageInterests';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Thanks from './pages/Thanks';
import DinnerClubApril9 from './pages/DinnerClubApril9';
import AdminHome from './pages/admin/AdminHome';
import AdminResetPassword from './pages/admin/AdminResetPassword';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/past" element={<Past />} />
          <Route path="/past/:slug" element={<PastRecap />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/get-involved" element={<GetInvolved />} />
          <Route path="/confirm-interest" element={<ConfirmInterest />} />
          <Route path="/manage-interests" element={<ManageInterests />} />
          <Route path="/dinners" element={<Dinners />} />
          <Route path="/dinner-club/april-9" element={<DinnerClubApril9 />} />
          <Route path="/events" element={<Events />} />
          <Route path="/experiences/:slug" element={<ExperienceDetail />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/thanks" element={<Thanks />} />
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/reset-password" element={<AdminResetPassword />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
};

export default App;
