import { Ionicons } from '@expo/vector-icons';
import { onAuthStateChanged } from 'firebase/auth';
import { addDoc, collection, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../../firebaseConfig';

export default function Home() {
  const [stats, setStats] = useState({ bookings: 0, spent: 0 });
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        const uid = user.uid;
        
        const qBookings = query(
          collection(db, "bookings"), 
          where("tenantId", "==", uid)
        );
        const unsubBookings = onSnapshot(qBookings, (snap) => {
          setStats(prev => ({ ...prev, bookings: snap.size }));
        });

        const qLogs = query(
          collection(db, "logs"), 
          where("userId", "==", uid),
          orderBy("timestamp", "desc"), 
          limit(5)
        );
        const unsubLogs = onSnapshot(qLogs, (snap) => {
          const logsList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setActivities(logsList);
          setLoading(false);
        }, (error) => {
          console.error("Home logs error:", error);
          setLoading(false);
        });

        return () => {
          unsubBookings();
          unsubLogs();
        };
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const submitAppReview = async () => {
    if (rating === 0 || comment.trim() === "") {
      if (Platform.OS === 'web') {
        window.alert("Please select a star rating and write a comment.");
      } else {
        Alert.alert("Missing Info", "Please select a star rating and write a comment.");
      }
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        userId: auth.currentUser?.uid,
        userName: auth.currentUser?.email?.split('@')[0] || "User",
        rating: rating,
        comment: comment,
        timestamp: new Date(),
      });

      if (Platform.OS === 'web') {
        window.alert("Thank you for your feedback!");
      } else {
        Alert.alert("Success", "Thank you for your feedback!");
      }
      
      setComment("");
      setRating(0);
    } catch (error) {
      Alert.alert("Error", "Could not save review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <ScrollView 
      key={auth.currentUser?.uid} 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {auth.currentUser?.email?.split('@')[0] || 'Guest'} 👋</Text>
        <Text style={styles.subGreeting}>Here's what's happening today.</Text>
      </View>

      {/* STATS SECTION */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={24} color="#007BFF" />
          <Text style={styles.statNumber}>{stats.bookings}</Text>
          <Text style={styles.statLabel}>Active Rent</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
          <Ionicons name="wallet" size={24} color="#2E7D32" />
          <Text style={styles.statNumber}>₱{(stats.bookings * 5000).toLocaleString()}</Text>
          <Text style={styles.statLabel}>Est. Total</Text>
        </View>
      </View>

      {/* RECENT ACTIVITY */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Recent Activity</Text>
        {activities.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={40} color="#CCC" />
            <Text style={styles.empty}>No activity recorded yet.</Text>
          </View>
        ) : (
          activities.map((item) => (
            <View key={item.id} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="flash" size={16} color="#FF9800" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.activityAction}>{item.action}</Text>
                <Text style={styles.activityTime}>
                  {item.timestamp?.toDate ? item.timestamp.toDate().toLocaleString() : "Just now"}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* FEEDBACK & RATING SECTION */}
      <View style={styles.reviewCard}>
        <Text style={styles.reviewTitle}>How are we doing? ⭐</Text>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Ionicons 
                name={star <= rating ? "star" : "star-outline"} 
                size={30} 
                color={star <= rating ? "#FFD700" : "#CCC"} 
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.reviewInput}
          placeholder="Share your feedback with us..."
          value={comment}
          onChangeText={setComment}
          multiline
        />

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={submitAppReview}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitBtnText}>Submit Feedback</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', padding: 20 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FA' },
  header: { marginTop: Platform.OS === 'ios' ? 50 : 30, marginBottom: 30 },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#1A1C1E' },
  subGreeting: { color: '#6C7278', fontSize: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard: { backgroundColor: '#FFF', width: '48%', padding: 20, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  statNumber: { fontSize: 22, fontWeight: 'bold', marginVertical: 5 },
  statLabel: { color: '#6C7278', fontSize: 14 },
  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  activityItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  activityIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFF3E0', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  activityAction: { fontWeight: '600', fontSize: 14, color: '#1A1C1E' },
  activityTime: { color: '#999', fontSize: 12 },
  emptyContainer: { alignItems: 'center', marginTop: 20 },
  empty: { textAlign: 'center', color: '#999', marginTop: 10 },
  reviewCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 15, elevation: 2, marginBottom: 20 },
  reviewTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  starRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15 },
  reviewInput: { backgroundColor: '#F8F9FA', borderRadius: 10, padding: 12, height: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E1E3E5', marginBottom: 15 },
  submitBtn: { backgroundColor: '#007BFF', padding: 15, borderRadius: 10, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});