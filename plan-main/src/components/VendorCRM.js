import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Navbar from './Navbar';
import { useAuth } from '../contexts/AuthContext';
import { Button, Modal, Form } from 'react-bootstrap';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(ArcElement, Tooltip, Legend);

const VendorPortal = () => {
  const { currentUser } = useAuth();
  const [vendorOrders, setVendorOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editedPaid, setEditedPaid] = useState('');

  useEffect(() => {
    const fetchVendorOrders = async () => {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, 'placeorder'),
          where('vendorid', '==', currentUser.uid),
          where('status', '==', 'booking confirmed')
        );
        const snapshot = await getDocs(q);
        const orders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setVendorOrders(orders);
      } catch (error) {
        console.error('Error fetching vendor orders:', error);
      }
    };

    fetchVendorOrders();
  }, [currentUser]);

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setEditedPaid(order.paidAmount || '');
    setShowModal(true);
  };

  const handleSaveChanges = async () => {
    const updatedPaid = parseFloat(editedPaid || '0');
    const pending = parseFloat(selectedOrder.totalAmount || '0') - updatedPaid;

    const docRef = doc(db, 'placeorder', selectedOrder.id);

    await updateDoc(docRef, {
      paidAmount: updatedPaid.toString(),
      pending: pending.toString()
    });

    setVendorOrders(prev =>
      prev.map(order =>
        order.id === selectedOrder.id
          ? {
              ...order,
              paidAmount: updatedPaid.toString(),
              pending: pending.toString()
            }
          : order
      )
    );

    setShowModal(false);
  };

  const getPieData = () => {
    const total = vendorOrders.reduce((sum, o) => sum + parseFloat(o.totalAmount || '0'), 0);
    const paid = vendorOrders.reduce((sum, o) => sum + parseFloat(o.paidAmount || '0'), 0);
    const pending = total - paid;

    return {
      labels: ['Paid', 'Pending'],
      datasets: [
        {
          data: [paid, pending],
          backgroundColor: ['#34d399', '#fbbf24'],
          hoverOffset: 6,
          borderWidth: 2,
        },
      ],
    };
  };

  const getClientPieData = (order) => {
    const paid = parseFloat(order.paidAmount || '0');
    const total = parseFloat(order.totalAmount || '0');
    const pending = total - paid;

    return {
      labels: ['Paid', 'Pending'],
      datasets: [
        {
          data: [paid, pending],
          backgroundColor: ['#34d399', '#f87171'],
          hoverOffset: 6,
          borderWidth: 2,
        },
      ],
    };
  };

  return (
    <div className="crm-bg min-vh-100 pb-5">
      <Navbar />
      <motion.h2 
        className="text-center mt-4 text-primary fw-bold"
        initial={{ opacity: 0, y: -30 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        Vendor CRM Dashboard
      </motion.h2>

      <div className="container mt-5">
        {/* Summary Cards */}
        <div className="row mb-4">
          {[{
            title: 'Total Orders',
            value: vendorOrders.length,
            icon: '📦',
          }, {
            title: 'Total Revenue',
            value: `₹${vendorOrders.reduce((sum, o) => sum + parseFloat(o.totalAmount || '0'), 0)}`,
            icon: '💰',
          }, {
            title: 'Pending Payments',
            value: `₹${vendorOrders.reduce((sum, o) => sum + (parseFloat(o.totalAmount || '0') - parseFloat(o.paidAmount || '0')), 0)}`,
            icon: '🕒',
          }].map((card, idx) => (
            <motion.div className="col-md-4" key={idx} whileHover={{ scale: 1.05 }} transition={{ type: 'spring', stiffness: 100 }}>
              <div className="card crm-card shadow-sm p-3 text-center border-0 rounded-4">
                <h5 className="text-muted">{card.title}</h5>
                <h4 className="text-dark fw-bold">{card.icon} {card.value}</h4>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pie Chart */}
        <motion.div className="mb-5" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          <div className="card shadow-sm p-4 text-center rounded-4 border-0">
            <h5 className="text-primary mb-4 fw-bold">Payment Overview</h5>
            <div className="d-flex flex-column align-items-center">
              <div style={{ width: 180, height: 180 }}>
                <Pie data={getPieData()} options={{
                  cutout: '65%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        boxWidth: 12,
                        padding: 16,
                        color: '#333',
                        font: { size: 14 },
                      },
                    },
                  },
                }} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Orders Table */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h5 className="mb-3 text-dark fw-semibold">Orders</h5>
          <div className="table-responsive">
            <table className="table table-hover rounded-3 shadow-sm">
              <thead className="table-light">
                <tr>
                  <th>Event</th>
                  <th>Client</th>
                  <th>Phone</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Pending</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendorOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.eventname}</td>
                    <td>{order.name}</td>
                    <td>{order.phone || 'N/A'}</td>
                    <td>₹{order.totalAmount || '0'}</td>
                    <td>₹{order.paidAmount || '0'}</td>
                    <td>₹{(parseFloat(order.totalAmount || '0') - parseFloat(order.paidAmount || '0')).toFixed(2)}</td>
                    <td><Button size="sm" className="milad-btn" onClick={() => handleViewDetails(order)}>View</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Client Payment Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <div className="row">
              <div className="col-md-6">
                <h6><strong>Client:</strong> {selectedOrder.name}</h6>
                <h6><strong>Phone:</strong> {selectedOrder.phone || 'N/A'}</h6>
                <h6><strong>Event:</strong> {selectedOrder.eventname}</h6>
                <Form.Group className="mb-3">
                  <Form.Label><strong>Total Amount</strong></Form.Label>
                  <Form.Control type="number" value={selectedOrder.totalAmount} readOnly disabled />
                </Form.Group>
                <Form.Group>
                  <Form.Label><strong>Paid Amount</strong></Form.Label>
                  <Form.Control type="number" value={editedPaid} onChange={(e) => setEditedPaid(e.target.value)} />
                </Form.Group>
                <p className="mt-3">
                  <strong>Pending:</strong> ₹{(parseFloat(selectedOrder.totalAmount || '0') - parseFloat(editedPaid || '0')).toFixed(2)}
                </p>
              </div>
              <div className="col-md-6 d-flex justify-content-center align-items-center">
                <div style={{ width: 200, height: 200 }}>
                  <Pie data={getClientPieData(selectedOrder)} options={{
                    cutout: '65%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          boxWidth: 12,
                          padding: 16,
                          color: '#333',
                          font: { size: 14 },
                        },
                      },
                    },
                  }} />
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button className="milad-btn" onClick={handleSaveChanges}>Save</Button>
        </Modal.Footer>
      </Modal>

      {/* Styles */}
      <style jsx="true">{`
        .crm-bg {
          background: linear-gradient(to right, #003f66);
        }
        .text-primary {
          color: #ffffff !important;
        }
        .milad-btn {
          background-color: #2b6cb0;
          border-color: #2b6cb0;
          color: white;
        }
        .milad-btn:hover {
          background-color: #2c5282;
          border-color: #2c5282;
        }
        .crm-card {
          background: linear-gradient(to top right, #ffffff, #e6f0ff);
          border-radius: 16px;
          transition: all 0.3s ease-in-out;
        }
        .crm-card:hover {
          box-shadow: 0 8px 24px rgba(247, 245, 245, 0.91);
          color: white;
        }
      `}</style>
    </div>
  );
};

export default VendorPortal;
