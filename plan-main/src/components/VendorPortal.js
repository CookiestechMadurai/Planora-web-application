// src/components/VendorPortal.js
import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import Navbar from './Navbar';
import { useAuth } from '../contexts/AuthContext';
import { Button, Modal } from 'react-bootstrap';

const VendorPortal = () => {
  const { currentUser } = useAuth();
  const [vendorOrders, setVendorOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchVendorOrders = async () => {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, 'placeorder'),
          where('vendorid', '==', currentUser.uid)
        );
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setVendorOrders(list);
      } catch (error) {
        console.error('Error fetching vendor orders:', error);
      }
    };

    fetchVendorOrders();
  }, [currentUser]);

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleApproveOrder = async () => {
    try {
      const orderRef = doc(db, 'placeorder', selectedOrder.id);
      await updateDoc(orderRef, { status: 'approved' });
      setVendorOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: 'approved' } : o));
      setShowModal(false);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  return (
    <div>
      <Navbar />
      <h2 className="text-center mt-4 text-custom-blue">📋 Vendor Portal - Manage Orders</h2>

      {vendorOrders.length === 0 ? (
        <p className="text-center mt-4">No orders assigned to you yet.</p>
      ) : (
        <div className="container mt-4">
          <div className="row">
            {vendorOrders.map(order => (
              <div key={order.id} className="col-md-6">
                <div className="card milad-card mb-4 p-3 shadow-sm border-0 rounded-4">
                  <div className="card-body">
                    <h5 className="fw-bold mb-2 text-primary-milad">{order.eventname}</h5>
                    <p className="mb-1"><strong>Client:</strong> {order.name}</p>
                    <p className="mb-1"><strong>Status:</strong> {order.status}</p>
                    <Button className="milad-btn mt-2" size="sm" onClick={() => handleViewDetails(order)}>
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-custom-blue text-white">
          <Modal.Title>📑 Order Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <>
              <p><strong>Event:</strong> {selectedOrder.eventname}</p>
              <p><strong>Client Name:</strong> {selectedOrder.name}</p>
              <p><strong>Amount:</strong> ₹{selectedOrder.requestedAmount}</p>
              <p><strong>Status:</strong> {selectedOrder.status}</p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Close</Button>
          {selectedOrder?.status !== 'approved' && (
            <Button className="milad-btn" onClick={handleApproveOrder}>✅ Approve Order</Button>
          )}
        </Modal.Footer>
      </Modal>

      <style jsx="true">{`
        .milad-card {
          background: #e6f0fa;
          border-left: 5px solid #003f66;
        }

        .text-custom-blue {
          color: #003f66;
        }

        .bg-custom-blue {
          background-color: #003f66;
        }

        .text-primary-milad {
          color: #2ecc71;
        }

        .milad-btn {
          background-color: #003f66;
          border-color: #003f66;
          color: white;
        }
        .milad-btn:hover {
          background-color: #002b4c;
          border-color: #002b4c;
        }
      `}</style>
    </div>
  );
};

export default VendorPortal;
