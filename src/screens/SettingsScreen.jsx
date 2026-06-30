import React, { useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useAuth } from '../context/AuthContext';

// 1. Move Static Data Outside (or to a separate config file)
const SETTINGS_OPTIONS = [
  { id: 'account_center', title: 'Account Center', subtitle: 'Password, security, personal details', isHeader: true },
  { id: 'notifications', title: 'Notification preferences' },
  { id: 'time_spent', title: 'Time spent' },
  { id: 'privacy', title: 'Account privacy', value: 'Public' },
  { id: 'friends', title: 'Close Friends' },
  { id: 'blocked', title: 'Blocked accounts' },
  { id: 'hide_story', title: 'Hide story and live' },
  { id: 'archive', title: 'Archiving and downloading' },
  { id: 'language', title: 'Language' },
  { id: 'permissions', title: 'Website permissions' },
];

// 2. Separate Sub-Components for Cleanliness
const AccountCenterHeader = ({ item }) => (
  <TouchableOpacity style={styles.accountCenterBox}>
    <Text style={styles.accountCenterTitle}>{item.title}</Text>
    <Text style={styles.accountCenterSub}>{item.subtitle}</Text>
  </TouchableOpacity>
);

const SettingRow = ({ item }) => (
  <TouchableOpacity style={styles.rowItem}>
    <Text style={styles.rowText}>{item.title}</Text>
    {item.value && <Text style={styles.rowValue}>{item.value}</Text>}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const navigation = useNavigation();
  const {user} = useAuth();
  

const handleLogout = async () => {
    try {
      const authInstance = getAuth();
      await signOut(authInstance);
      Toast.show({
        type: 'success',
        text1: 'Logged Out',
        text2: 'You have been successfully signed out.',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Logout Failed',
        text2: 'Failed to log out. Please try again.',
        position: 'top',
        visibilityTime: 2500,
      });
    }
  };
  // Memoize the list renderer to prevent re-creation on parent updates
  const renderSettingItem = ({ item }) => {
    if (item.isHeader) {
      return <AccountCenterHeader item={item} />;
    }
    return <SettingRow item={item} />;
  };

  // Footer keeps code neat instead of trailing elements in ScrollView
  const ListFooter = useMemo(() => (
    <View>
      <View style={styles.sectionSeparator} />
      <View style={styles.loginSection}>
        <Text style={styles.sectionHeader}>Login</Text>
        
        <TouchableOpacity style={styles.loginRow}>
          <Text style={styles.blueText}>Add account</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginRow} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out {user.displayName}</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), [user.displayName]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings and activity</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Optimized List Handling */}
      <FlatList
        data={SETTINGS_OPTIONS}
        renderItem={renderSettingItem}
        keyExtractor={(item) => item.id}
        ListFooterComponent={ListFooter}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { height: 52, borderBottomWidth: 0.5, borderBottomColor: '#dbdbdb', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  closeButton: { paddingVertical: 6, paddingRight: 12 },
  closeButtonText: { fontSize: 20, color: '#000', fontWeight: '300' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#000', textAlign: 'center' },
  headerSpacer: { width: 32 },
  accountCenterBox: { margin: 16, padding: 16, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e1e1e1', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2, elevation: 2 },
  accountCenterTitle: { fontSize: 15, fontWeight: '600', color: '#000' },
  accountCenterSub: { fontSize: 13, color: '#737373', marginTop: 4 },
  rowItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 16, backgroundColor: '#fff' },
  rowText: { fontSize: 15, color: '#000' },
  rowValue: { fontSize: 14, color: '#737373' },
  sectionSeparator: { height: 8, backgroundColor: '#f5f5f5', marginVertical: 10 },
  loginSection: { paddingBottom: 40 },
  sectionHeader: { fontSize: 14, fontWeight: '600', color: '#737373', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 5 },
  loginRow: { paddingVertical: 14, paddingHorizontal: 16 },
  blueText: { fontSize: 15, color: '#0095f6' },
  logoutText: { fontSize: 15, color: '#ed4956', fontWeight: '500' },
});