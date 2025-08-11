import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

const Negotiate = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [negotiationAmount, setNegotiationAmount] = useState('');

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const docRef = doc(db, 'postorder', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setCompany({ id: docSnap.id, ...docSnap.data() });
        } else {
          alert('Company not found');
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching company:', error);
      }
    };

    fetchCompany();
  }, [id, navigate]);

  const handleNegotiateClick = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setShowModal(true);
  };

  const handleRequestSubmit = async () => {
    if (!negotiationAmount.trim()) {
      alert('Please enter an amount.');
      return;
    }

    const negotiateData = {
      userid: currentUser.uid,
      name: currentUser.displayName || 'Anonymous',
      vendorid: company.vendorid,
      companyname: company.businessname,
      eventname: company.eventname,
      requestedAmount: negotiationAmount,
      status: 'pending',
      time: serverTimestamp(),
    };

    await addDoc(collection(db, 'negotiations'), negotiateData);
    alert('Negotiation request sent!');
    setShowModal(false);
    setNegotiationAmount('');
    navigate(-1);
  };

  if (!company) return <p style={styles.loading}>Loading...</p>;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.pageHeader}>Negotiation Request</h1>
        <p style={styles.introText}>
          You're viewing details about an event and can propose a custom amount to negotiate with the company.
        </p>

        {company.imageUrl && (
          <div style={styles.imageFrame}>
            <img
              src={company.imageUrl}
              alt="Company or Event"
              style={styles.framedImage}
              onError={(e) => (e.target.style.display = 'none')}
            />
          </div>
        )}

        <h2 style={styles.sectionHeading}>{company.businessname}</h2>
        <p style={styles.detailItem}><strong>Event:</strong> {company.eventname}</p>
        <p style={styles.detailItem}><strong>Vendor ID:</strong> {company.vendorid}</p>

        <div style={styles.guidanceBox}>
          <p>
            If you'd like to negotiate pricing or make a custom request, click the button below and enter your proposed offer.
            We'll notify the vendor and they will review your request.
          </p>
        </div>

        <button style={styles.primaryButton} onClick={handleNegotiateClick}>
          Start Negotiation
        </button>
      </div>

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox} className="modal-fade">
            <h2 style={styles.modalTitle}>Propose Your Offer</h2>
            <hr style={styles.divider} />
            <input
              style={styles.input}
              type="number"
              value={negotiationAmount}
              onChange={(e) => setNegotiationAmount(e.target.value)}
              placeholder="Enter your offer"
            />
            <div style={styles.buttonRow}>
              <button style={styles.confirmButton} onClick={handleRequestSubmit}>Submit</button>
              <button style={styles.cancelButton} onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 20px',
    display: 'flex',
    justifyContent: 'center',
    animation: 'fadeIn 1s ease-in',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '35px',
    maxWidth: '520px',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    textAlign: 'center',
    transition: 'all 0.3s ease',
  },
  pageHeader: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '10px',
  },
  introText: {
    fontSize: '16px',
    color: '#475569',
    marginBottom: '20px',
  },
  imageFrame: {
    border: '10px solid #f1f5f9',
    padding: '6px',
    borderRadius: '16px',
    backgroundColor: '#ffffff',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.1)',
    marginBottom: '20px',
    transition: 'transform 0.3s ease-in-out',
    overflow: 'hidden',
  },
  framedImage: {
    width: '100%',
    height: '250px',
    objectFit: 'cover',
    borderRadius: '10px',
    display: 'block',
    boxShadow: 'inset 0 0 5px rgba(0,0,0,0.05)',
  },
  sectionHeading: {
    fontSize: '20px',
    fontWeight: '600',
    marginTop: '10px',
    color: '#1e293b',
  },
  detailItem: {
    fontSize: '15px',
    color: '#334155',
    margin: '6px 0',
  },
  guidanceBox: {
    backgroundColor: '#f8fafc',
    padding: '16px',
    borderRadius: '10px',
    fontSize: '15px',
    color: '#475569',
    marginTop: '20px',
    marginBottom: '30px',
    borderLeft: '4px solid #2563eb',
  },
  primaryButton: {
    padding: '12px 30px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  loading: {
    textAlign: 'center',
    marginTop: '50px',
    fontSize: '18px',
    color: '#64748b',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalBox: {
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '10px',
    width: '90%',
    maxWidth: '400px',
    boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
    transform: 'scale(1)',
    animation: 'scaleIn 0.4s ease-out',
  },
  modalTitle: {
    fontSize: '20px',
    marginBottom: '10px',
    color: '#1e293b',
  },
  divider: {
    margin: '10px 0 20px 0',
    border: 'none',
    height: '1px',
    backgroundColor: '#e2e8f0',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '16px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    marginBottom: '20px',
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
  },
  confirmButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#059669',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  cancelButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#dc2626',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
};

// Inject CSS animations
const animationCSS = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
`;

if (typeof document !== 'undefined') {
  const styleTag = document.createElement('style');
  styleTag.innerHTML = animationCSS;
  document.head.appendChild(styleTag);
}

export default Negotiate;
