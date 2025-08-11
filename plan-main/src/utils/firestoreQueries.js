// src/utils/firestoreQueries.js
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

// ✅ Fetch Orders Posted by Current Vendor (Your Posts)
export const fetchUserOrders = async (userId) => {
  try {
    const q = query(collection(db, 'postorder'), where('vendorid', '==', userId));
    const querySnapshot = await getDocs(q);
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() });
    });
    return orders;
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }
};

// ✅ Fetch Negotiations Requested by Current User
export const fetchUserNegotiations = async (userId) => {
  try {
    const q = query(collection(db, 'negotiations'), where('userid', '==', userId));
    const querySnapshot = await getDocs(q);
    const negotiations = [];
    querySnapshot.forEach((doc) => {
      negotiations.push({ id: doc.id, ...doc.data() });
    });
    return negotiations;
  } catch (error) {
    console.error('Error fetching user negotiations:', error);
    return [];
  }
};
