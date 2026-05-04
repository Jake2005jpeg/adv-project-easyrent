import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
    addDoc,
    collection,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where
} from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, db } from '../firebaseConfig';

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "bookings"), 
      where("tenantId", "==", auth.currentUser.uid)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (bookingId: string, newStatus: string, price: number) => {
    try {
      const bookingRef = doc(db, "bookings", bookingId);
      
      await updateDoc(bookingRef, { 
        status: newStatus,
        updatedAt: serverTimestamp() 
      });

      if (newStatus === 'completed') {
        await addDoc(collection(db, "payments"), {
          bookingId: bookingId,
          amount: price,
          userId: auth.currentUser?.uid,
          status: "paid",
          timestamp: serverTimestamp()
        });
      }

      await addDoc(collection(db, "logs"), {
        action: `Booking status changed to ${newStatus}`,
        referenceId: bookingId,
        userId: auth.currentUser?.uid,
        timestamp: serverTimestamp()
      });

      Alert.alert("Status Updated", `Booking is now ${newStatus}`);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color="#007BFF" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Transactions</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.title}>{item.propertyName}</Text>
              <Text style={[styles.status, { color: item.status === 'pending' ? '#FFA500' : item.status === 'completed' ? '#28A745' : '#FF3B30' }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.price}>₱{Number(item.price).toLocaleString()}</Text>
            
            {item.status === 'pending' && (
              <View style={styles.btnRow}>
                <TouchableOpacity 
                  style={styles.cancelBtn} 
                  onPress={() => updateStatus(item.id, 'cancelled', item.price)}
                >
                  <Text style={{ color: '#FF3B30', fontWeight: 'bold' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.completeBtn} 
                  onPress={() => updateStatus(item.id, 'completed', item.price)}
                >
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>Complete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No bookings yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#EEE' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  card: { backgroundColor: '#FFF', padding: 20, marginHorizontal: 20, marginTop: 15, borderRadius: 15, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: 'bold' },
  status: { fontWeight: '800', fontSize: 12 },
  price: { color: '#666', fontSize: 16, marginBottom: 15 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, borderWidth: 1, borderColor: '#FF3B30' },
  completeBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#28A745' },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' }
});