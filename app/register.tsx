import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebaseConfig';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert("Missing Info", "Please fill out all fields to continue.");
      return;
    }

    setLoading(true);
    try {
      const userCert = await createUserWithEmailAndPassword(auth, email, password);
      
      await setDoc(doc(db, "users", userCert.user.uid), {
        fullName: name,
        email: email,
        role: "renter",
        createdAt: new Date().toISOString()
      });

      router.replace('/(tabs)/index'); 
    } catch (error: any) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.header}>Create Account</Text>
        <Text style={styles.subHeader}>Join EasyRent and start exploring.</Text>

        <TextInput placeholder="Full Name" style={styles.input} onChangeText={setName} placeholderTextColor="#999" />
        <TextInput placeholder="Email Address" style={styles.input} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#999" />
        <TextInput placeholder="Password" style={styles.input} onChangeText={setPassword} secureTextEntry placeholderTextColor="#999" />

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/')} style={styles.link}>
          <Text style={styles.linkText}>Already have an account? <Text style={{fontWeight: 'bold', color: '#007BFF'}}>Log In</Text></Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  inner: { flex: 1, padding: 24, justifyContent: 'center' },
  header: { fontSize: 32, fontWeight: '800', color: '#1A1C1E', marginBottom: 8 },
  subHeader: { fontSize: 16, color: '#6C7278', marginBottom: 32 },
  input: { 
    backgroundColor: '#FFFFFF', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 16, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E1E3E5',
    elevation: 2
  },
  button: { 
    backgroundColor: '#007BFF', 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 10,
    elevation: 5
  },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  link: { marginTop: 24, alignItems: 'center' },
  linkText: { color: '#6C7278', fontSize: 14 }
});