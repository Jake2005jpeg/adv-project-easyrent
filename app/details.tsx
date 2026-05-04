import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, db } from '../firebaseConfig';

export default function PropertyDetails() {
  const params = useLocalSearchParams();
  const router = useRouter();
  
  const [isBooking, setIsBooking] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  
  const [paymentMethod, setPaymentMethod] = useState('gcash'); 
  const [phoneNumber, setPhoneNumber] = useState(''); 
  const [selectedBank, setSelectedBank] = useState('BDO');
  const [bankAccount, setBankAccount] = useState(''); 

  const isOccupied = params.status === 'occupied';

  const paymentOptions = [
    { id: 'gcash', label: 'GCash', icon: 'wallet-outline', color: '#007BFF' },
    { id: 'paypal', label: 'PayPal', icon: 'logo-paypal', color: '#003087' },
    { id: 'bank', label: 'Bank Transfer', icon: 'business-outline', color: '#6C7278' },
  ];

  const banks = ['BDO', 'PNB', 'BPI', 'Metrobank', 'UnionBank'];

  const handleBooking = async () => {
    if (!auth.currentUser) return Alert.alert("Error", "Please login first");

    if ((paymentMethod === 'gcash' || paymentMethod === 'paypal') && !phoneNumber) {
        return Alert.alert("Required", "Please enter your account number/phone.");
    }
    if (paymentMethod === 'bank' && !bankAccount) {
        return Alert.alert("Required", "Please enter your bank account number.");
    }
    
    if (isOccupied) return Alert.alert("Unavailable", "This property is already rented.");

    setIsBooking(true);
    try {
      const bookingRef = await addDoc(collection(db, "bookings"), {
        propertyId: params.id,
        propertyName: params.title,
        tenantId: auth.currentUser.uid,
        price: Number(params.price),
        paymentDetails: {
            method: paymentMethod,
            accountNumber: paymentMethod === 'bank' ? bankAccount : phoneNumber,
            bankName: paymentMethod === 'bank' ? selectedBank : 'N/A'
        },
        status: "completed", 
        timestamp: serverTimestamp(), 
      });

      const propertyRef = doc(db, "properties", params.id as string);
      await updateDoc(propertyRef, { status: "occupied" });

      await addDoc(collection(db, "logs"), {
        action: `Rented ${params.title} via ${paymentMethod.toUpperCase()}`,
        userId: auth.currentUser.uid,
        timestamp: serverTimestamp(),
      });

      Alert.alert("Success!", "Booking confirmed!");
      router.replace('/(tabs)/explore'); 
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header & Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: params.image as string }} style={styles.image} />
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{params.title}</Text>
          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          {paymentOptions.map((option) => (
            <View key={option.id}>
                <TouchableOpacity 
                style={[styles.paymentItem, paymentMethod === option.id && styles.selectedPayment]}
                onPress={() => setPaymentMethod(option.id)}
                >
                    <Ionicons name={option.icon as any} size={22} color={option.color} />
                    <Text style={styles.paymentLabel}>{option.label}</Text>
                    <View style={[styles.radioCircle, paymentMethod === option.id && styles.radioSelected]}>
                        {paymentMethod === option.id && <View style={styles.radioDot} />}
                    </View>
                </TouchableOpacity>

                {/* Conditional Input for GCash / PayPal */}
                {paymentMethod === option.id && (option.id === 'gcash' || option.id === 'paypal') && (
                    <TextInput
                        style={styles.subInput}
                        placeholder={`Enter ${option.label} Number/Email`}
                        keyboardType="numeric"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                    />
                )}

                {/* Conditional Input for Bank */}
                {paymentMethod === option.id && option.id === 'bank' && (
                    <View style={styles.bankContainer}>
                        <Text style={{fontSize: 12, marginBottom: 5, color: '#666'}}>Select Bank:</Text>
                        <View style={styles.bankPickerRow}>
                            {banks.map(b => (
                                <TouchableOpacity key={b} onPress={() => setSelectedBank(b)} 
                                    style={[styles.bankTag, selectedBank === b && styles.selectedBankTag]}>
                                    <Text style={{color: selectedBank === b ? '#FFF' : '#333', fontSize: 10}}>{b}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TextInput
                            style={styles.subInput}
                            placeholder="Enter Bank Account Number"
                            keyboardType="numeric"
                            value={bankAccount}
                            onChangeText={setBankAccount}
                        />
                    </View>
                )}
            </View>
          ))}

          {/* Footer Rent Section */}
          <View style={styles.footer}>
            <View>
              <Text style={styles.priceLabel}>Monthly</Text>
              <Text style={styles.priceValue}>₱{Number(params.price).toLocaleString()}</Text>
            </View>
            <TouchableOpacity 
              style={[styles.bookButton, (isBooking || isOccupied) && { backgroundColor: '#BDC3C7' }]} 
              onPress={handleBooking}
              disabled={isBooking || isOccupied}
            >
              {isBooking ? <ActivityIndicator color="#FFF" /> : <Text style={styles.bookText}>Rent Now</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  imageContainer: { width: '100%', height: 300 },
  image: { width: '100%', height: '100%' },
  backButton: { position: 'absolute', top: 50, left: 20, backgroundColor: '#FFF', padding: 10, borderRadius: 25 },
  content: { padding: 24, backgroundColor: '#FFF' },
  title: { fontSize: 24, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#F1F3F5', marginVertical: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  
  paymentItem: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#EEE', marginBottom: 5 },
  selectedPayment: { borderColor: '#007BFF', backgroundColor: '#F0F7FF' },
  paymentLabel: { flex: 1, marginLeft: 15, fontSize: 16 },
  radioCircle: { height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: '#007BFF', alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: '#007BFF' },
  radioDot: { height: 10, width: 10, borderRadius: 5, backgroundColor: '#007BFF' },

  subInput: { backgroundColor: '#F8F9FA', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#DDD', marginBottom: 15, marginTop: 5 },
  bankContainer: { padding: 10, backgroundColor: '#F8F9FA', borderRadius: 10, marginBottom: 15 },
  bankPickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 10 },
  bankTag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, backgroundColor: '#EEE' },
  selectedBankTag: { backgroundColor: '#007BFF' },

  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 30, backgroundColor: '#F8F9FA', padding: 20, borderRadius: 20 },
  priceLabel: { color: '#6C7278', fontSize: 14 },
  priceValue: { fontSize: 24, fontWeight: '800', color: '#007BFF' },
  bookButton: { backgroundColor: '#007BFF', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 15 },
  bookText: { color: '#FFF', fontWeight: 'bold' }
});