// src/components/MyRequests.jsx
import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const MyRequests = () => {
  const { currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    if (!currentUser) return;

    try {
      const q = query(
        collection(db, 'negotiations'),
        where('userid', '==', currentUser.uid)
      );

      const querySnapshot = await getDocs(q);
      const requestsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setRequests(requestsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching requests:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [currentUser]);

  const handlePlaceOrder = (request) => {
    setSelectedRequest(request);
  };

  const handleConfirmOrder = async () => {
    const gst = selectedRequest.requestedAmount * 0.18;
    const convenienceFee = 100;
    const total = selectedRequest.requestedAmount + gst + convenienceFee;

    await addDoc(collection(db, 'placeorder'), {
      ...selectedRequest,
      totalAmount: total,
      gst: gst,
      convenienceFee: convenienceFee,
      status: 'booking confirmed',
      orderTime: new Date(),
      userid: currentUser.uid,
    });

    // Delete from negotiations
    await deleteDoc(doc(db, 'negotiations', selectedRequest.id));

    setSelectedRequest(null);
    fetchRequests();
    navigate('/my-orders', { state: { orderPlaced: true } });
  };

  return (
    <div className="font-sans bg-gradient-to-b from-white via-gray-50 to-gray-100 min-vh-100 container-fluid px-0">
      <Navbar />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="container my-5"
      >
        <h2 className="text-center fw-bold mb-4">💬 Your Requests</h2>

        {loading ? (
          <p className="text-center">Loading your requests...</p>
        ) : requests.length === 0 ? (
          <p className="text-center">You have not made any requests yet.</p>
        ) : (
          <div className="row justify-content-center">
            {requests.map((request) => (
              <motion.div
                key={request.id}
                className="col-md-5 col-lg-4 mb-4"
                whileHover={{ scale: 1.02 }}
              >
                <div className="card shadow-sm p-3 rounded-4">
                  <h5 className="fw-bold text-primary">{request.eventname}</h5>
                  <p className="mb-1">
                    <strong>Company:</strong> {request.companyname}
                  </p>
                  <p className="mb-1">
                    <strong>Requested Amount:</strong> ₹{request.requestedAmount}
                  </p>
                  <p className="mb-1">
                    <strong>Status:</strong>{' '}
                    <span
                      className={`badge ${
                        request.status === 'pending'
                          ? 'bg-warning text-dark'
                          : request.status === 'approved'
                          ? 'bg-success'
                          : 'bg-secondary'
                      }`}
                    >
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </p>
                  <p className="text-muted mb-3">
                    <small>
                      {request.time?.seconds
                        ? new Date(request.time.seconds * 1000).toLocaleString()
                        : 'No Time Provided'}
                    </small>
                  </p>
                  {request.status === 'approved' && (
                    <button className="btn btn-primary w-100" onClick={() => handlePlaceOrder(request)}>
                      ✅ Place Order
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <Footer />

      <AnimatePresence>
        {selectedRequest && (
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
              <h4 className="text-primary mb-3">🧾 Invoice Summary</h4>
              <p><strong>Company:</strong> {selectedRequest.companyname}</p>
              <p><strong>Negotiated Amount:</strong> ₹{selectedRequest.requestedAmount}</p>
              <p><strong>GST (18%):</strong> ₹{(selectedRequest.requestedAmount * 0.18).toFixed(2)}</p>
              <p><strong>Convenience Fee:</strong> ₹100</p>
              <hr />
              <h5><strong>Total:</strong> ₹{(selectedRequest.requestedAmount * 1.18 + 100).toFixed(2)}</h5>
              <button className="btn btn-success mt-3 px-4" onClick={handleConfirmOrder}>
                ✅ Accept & Place Order
              </button>
              <button className="btn btn-outline-secondary mt-2 px-4" onClick={() => setSelectedRequest(null)}>
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyRequests;
