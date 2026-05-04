import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../firebaseConfig';

export default function AddProperty() {
  const [form, setForm] = useState({ title: '', location: '', price: '', description: '', image: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    if (!form.title || !form.price || !form.location) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "properties"), {
        ...form,
        price: Number(form.price), 
        createdAt: new Date().toISOString(),
      });
      Alert.alert("Success!", "Property listed successfully.");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>List a Property</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Property Title *</Text>
        <TextInput style={styles.input} placeholder="e.g. Modern Studio" onChangeText={(val) => setForm({...form, title: val})} />

        <Text style={styles.label}>Location *</Text>
        <TextInput style={styles.input} placeholder="e.g. Davao City" onChangeText={(val) => setForm({...form, location: val})} />

        <Text style={styles.label}>Monthly Price (₱) *</Text>
        <TextInput style={styles.input} placeholder="e.g. 15000" keyboardType="numeric" onChangeText={(val) => setForm({...form, price: val})} />

        <Text style={styles.label}>Image URL</Text>
        <TextInput style={styles.input} placeholder="https://image-link.com" onChangeText={(val) => setForm({...form, image: val})} />

        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, { height: 100 }]} multiline placeholder="Tell us about the place..." onChangeText={(val) => setForm({...form, description: val})} />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>Post Listing</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 60, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#6C7278', marginBottom: 8 },
  input: { backgroundColor: '#F8F9FA', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#E1E3E5' },
  submitBtn: { backgroundColor: '#007BFF', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});