// src/components/MyOrders.js
import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import Navbar from './Navbar';
import { Modal, Button } from 'react-bootstrap';

const MyOrders = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, 'placeorder'),
          where('userid', '==', currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const orderList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(orderList);
      } catch (error) {
        console.error('Error fetching orders:', error);
      }
    };

    fetchOrders();
  }, [currentUser]);

  const formatFirestoreTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    const time = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return time.toLocaleString();
  };

  const calculateTotalAmount = (order) => {
    const amount = parseFloat(order.requestedAmount || 0);
    const gst = amount * 0.18;
    const convenienceFee = 100;
    return (amount + gst + convenienceFee).toFixed(2);
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  return (
    <div>
      <Navbar />
      <h2 className="text-center mt-4 text-custom-blue">📦 Your Orders</h2>

      {orders.length === 0 ? (
        <p className="text-center mt-4">No orders found.</p>
      ) : (
        <div className="container mt-4">
          <div className="row">
            {orders.map(order => (
              <div key={order.id} className="col-md-6">
                <div className="card milad-card mb-4 p-3 shadow-sm border-0 rounded-4">
                  <div className="card-body">
                    <h5 className="fw-bold mb-3 text-primary-milad">{order.eventname}</h5>
                    <p className="mb-1"><strong>Vendor:</strong> {order.companyname}</p>
                    <p className="mb-1"><strong>Location:</strong> {order.location || 'Not specified'}</p>
                    <p className="mb-3"><strong>Status:</strong> <span className="text-success">{order.status}</span></p>
                    <Button className="milad-btn" size="sm" onClick={() => handleViewDetails(order)}>
                      View All
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-custom-blue text-white">
          <Modal.Title>🧾 Order Invoice</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <>
              <h5 className="text-primary-milad">{selectedOrder.eventname}</h5>
              <p><strong>Vendor Name:</strong> {selectedOrder.companyname}</p>
              <p><strong>Contact:</strong> {selectedOrder.name}</p>
              <p><strong>Mobile:</strong> {selectedOrder.mobilenumber}</p>
              <hr />
              <p><strong>Negotiated Amount:</strong> ₹{selectedOrder.requestedAmount}</p>
              <p><strong>GST (18%):</strong> ₹{(parseFloat(selectedOrder.requestedAmount || 0) * 0.18).toFixed(2)}</p>
              <p><strong>Convenience Fee:</strong> ₹100</p>
              <hr />
              <p><strong>Total Amount:</strong> ₹{calculateTotalAmount(selectedOrder)}</p>
              <p className="text-muted"><small><strong>Order Time:</strong> {formatFirestoreTimestamp(selectedOrder.orderTime)}</small></p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* Custom Styles */}
      <style jsx="true">{`
        .text-primary-milad {
          color: #003f66;
        }

        .text-custom-blue {
          color: #003f66;
        }

        .bg-custom-blue {
          background-color: #003f66 !important;
        }

        .milad-card {
          background: linear-gradient(145deg, #BFD6F5, #ffffff);
          border-left: 6px solid #f1c40f;
          box-shadow: 0 4px 12px rgba(0, 63, 102, 0.15);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .milad-card:hover {
          transform: scale(1.02);
          box-shadow: 0 6px 20px rgba(0, 63, 102, 0.25);
        }

        .milad-btn {
          background-color: #003f66;
          border-color: #003f66
          color: white;
        }

        .milad-btn:hover {
          background-color: #003f66;
          border-color: #003f66;
        }
      `}</style>
    </div>
  );
};

export default MyOrders;
