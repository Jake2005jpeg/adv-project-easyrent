import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { auth, db } from '../../firebaseConfig';

export default function ProfileScreen() {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [logoutVisible, setLogoutVisible] = useState(false); // State for custom modal
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchUserData(user.uid);
      } else {
        setUserData(null);
        setLoading(false);
        router.replace('/');
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserData = async (uid: string) => {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const uploadProfilePic = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission Denied", "We need access to your photos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.2,
      base64: true,
    });

    if (!result.canceled && auth.currentUser) {
      const base64Img = `data:image/jpg;base64,${result.assets[0].base64}`;
      try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), { profilePic: base64Img });
        setUserData((prev: any) => ({ ...prev, profilePic: base64Img }));
      } catch (e) {
        Alert.alert("Error", "Failed to save photo.");
      }
    }
  };

  const handleLogoutPress = () => {
    setLogoutVisible(true);
  };

  const executeLogout = async () => {
    try {
      setLogoutVisible(false);
      await signOut(auth);
      router.replace('/');
    } catch (error) {
      Alert.alert("Error", "Failed to logout");
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* CUSTOM LOGOUT MODAL (Replaces wtf browser popup) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={logoutVisible}
        onRequestClose={() => setLogoutVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconCircle}>
                <Ionicons name="log-out" size={30} color="#FF3B30" />
            </View>
            <Text style={styles.modalTitle}>Confirm Logout</Text>
            <Text style={styles.modalSubTitle}>Are you sure you want to log out of your account?</Text>
            
            <View style={styles.modalActionRow}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]} 
                onPress={() => setLogoutVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, styles.confirmBtn]} 
                onPress={executeLogout}
              >
                <Text style={styles.confirmBtnText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity 
        onPress={handleLogoutPress} 
        style={styles.topLogoutBtn}
        activeOpacity={0.6}
      >
        <Ionicons name="log-out-outline" size={26} color="#FF3B30" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={uploadProfilePic} activeOpacity={0.7}>
            <View style={styles.avatarPlaceholder}>
              {userData?.profilePic ? (
                <Image source={{ uri: userData.profilePic }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>
                  {userData?.fullName?.charAt(0).toUpperCase() || 'U'}
                </Text>
              )}
              <View style={styles.cameraIcon}>
                <Ionicons name="camera" size={16} color="white" />
              </View>
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>{userData?.fullName || 'User'}</Text>
          <Text style={styles.userEmail}>{auth.currentUser?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{userData?.role?.toUpperCase() || 'RENTER'}</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/my-bookings')}>
            <Ionicons name="receipt-outline" size={22} color="#007BFF" />
            <Text style={styles.menuText}>My Transactions</Text>
            <Ionicons name="chevron-forward" size={18} color="#CCC" />
          </TouchableOpacity>

          {userData?.role === 'owner' && (
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/add-property')}>
              <Ionicons name="add-circle-outline" size={22} color="#28A745" />
              <Text style={styles.menuText}>List New Property</Text>
              <Ionicons name="chevron-forward" size={18} color="#CCC" />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topLogoutBtn: { 
    position: 'absolute', 
    top: Platform.OS === 'ios' ? 60 : 50, 
    right: 20, 
    zIndex: 1000,
    padding: 10,
    backgroundColor: '#FFF',
    borderRadius: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5
  },
  header: { 
    backgroundColor: '#FFF', 
    paddingTop: 90, 
    paddingBottom: 30, 
    alignItems: 'center', 
    borderBottomWidth: 1, 
    borderBottomColor: '#E1E3E5' 
  },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#007BFF', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarText: { color: '#FFF', fontSize: 40, fontWeight: 'bold' },
  cameraIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#333', padding: 6, borderRadius: 15 },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#1A1C1E' },
  userEmail: { fontSize: 14, color: '#6C7278', marginTop: 4 },
  roleBadge: { marginTop: 10, backgroundColor: '#E3F2FD', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  roleText: { fontSize: 10, fontWeight: 'bold', color: '#007BFF' },
  menuSection: { marginTop: 20, paddingHorizontal: 20 },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    padding: 18, 
    borderRadius: 15, 
    marginBottom: 10, 
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  menuText: { flex: 1, fontSize: 16, fontWeight: '500', marginLeft: 15, color: '#1A1C1E' },
  
  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: '#FFF',
    borderRadius: 25,
    padding: 25,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10
  },
  modalIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 10 },
  modalSubTitle: { fontSize: 15, color: '#6C7278', textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  modalActionRow: { flexDirection: 'row', width: '100%', gap: 12 },
  modalBtn: { flex: 1, paddingVertical: 15, borderRadius: 15, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#F1F3F5' },
  confirmBtn: { backgroundColor: '#FF3B30' },
  cancelBtnText: { color: '#1A1C1E', fontWeight: 'bold', fontSize: 16 },
  confirmBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});