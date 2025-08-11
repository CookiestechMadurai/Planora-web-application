import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import Navbar from './Navbar';
import HeroBanner from './HeroBanner';
import SearchSection from './SearchSection';
import PopularCities from './PopularCities';
import CompanyGrid from './CompanyGrid';
import Footer from './Footer';
import { useAuth } from '../contexts/AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';

const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    if (location.state && location.state.showInstallPrompt) {
      setShowInstallPrompt(true);
    }
  }, [location.state]);

  const handleInstallClick = () => {
    window.location.href = 'https://play.google.com/store/apps/details?id=com.mycompany.plan';
  };

  const handleNotNowClick = () => {
    setShowInstallPrompt(false);
  };

  return (
    <div className="bg-main text-light min-vh-100 font-smooth">
      <Navbar />

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-4"
      >
        <HeroBanner />
      </motion.div>

      {currentUser && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="container my-4"
        >
          <div className="row justify-content-center g-3">
            <div className="col-auto">
              <button
                className="btn btn-gradient-blue px-4 py-2"
                onClick={() => navigate('/my-orders')}
              >
                📦 Your Orders
              </button>
            </div>
            <div className="col-auto">
              <button
                className="btn btn-gradient-green px-4 py-2"
                onClick={() => navigate('/my-requests')}
              >
                💬 Your Requests
              </button>
            </div>
            <div className="col-auto">
              <button
                className="btn btn-gradient-orange px-4 py-2"
                onClick={() => navigate('/vendor-crm')}
              >
                📊 Track Your Order
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
        className="mb-4"
      >
        <SearchSection />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
        className="mb-4"
      >
        <PopularCities />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
        className="mb-4"
      >
        <CompanyGrid />
      </motion.div>

      <Footer />

      {/* Install Prompt Modal */}
      <AnimatePresence>
        {showInstallPrompt && (
          <motion.div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center bg-dark bg-opacity-75"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ zIndex: 2000 }}
          >
            <motion.div
              className="bg-white p-4 rounded-4 text-center shadow"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{ maxWidth: '400px', width: '90%' }}
            >
              <h4 className="mb-3 text-primary fw-bold">✨ View in App for the Best Experience!</h4>
              <p className="mb-4 text-muted">
                Install our app now for smoother navigation, exclusive offers, and fast loading 🚀
              </p>
              <div className="d-flex justify-content-around">
                <button className="btn btn-primary px-4" onClick={handleInstallClick}>
                  Install
                </button>
                <button className="btn btn-outline-primary px-4" onClick={handleNotNowClick}>
                  Not Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Theme Styles */}
      <style jsx="true">{`
        .bg-main {
          background-color: #003f66;
        }

        .font-smooth {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .btn-gradient-blue {
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          color: #fff;
          border: none;
          font-weight: 600;
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .btn-gradient-blue:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(59, 130, 246, 0.3);
        }

        .btn-gradient-green {
          background: linear-gradient(135deg, #10b981, #047857);
          color: #fff;
          border: none;
          font-weight: 600;
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .btn-gradient-green:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(16, 185, 129, 0.3);
        }

        .btn-gradient-orange {
          background: linear-gradient(135deg, #f97316, #c2410c);
          color: #fff;
          border: none;
          font-weight: 600;
          border-radius: 12px;
          transition: all 0.3s ease;
        }

        .btn-gradient-orange:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(249, 115, 22, 0.3);
        }
      `}</style>
    </div>
  );
};

export default Home;
