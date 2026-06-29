import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAuth, signOut } from '@react-native-firebase/auth';
export default function SettingsScreen() {
  const navigation = useNavigation();
const handleLogout = async () => {
  try {
    const authInstance = getAuth();
    await signOut(authInstance);
    // Note: No need to alert or navigate manually! 
    // Your AppNavigation listener will handle the switch automatically.
  } catch (error) {
    console.error('Error signing out: ', error);
    alert('Failed to log out. Please try again.');
  }
};

  // Mock array matching Instagram's account settings breakdown
  const settingsOptions = [
    { title: 'Account Center', subtitle: 'Password, security, personal details', isHeader: true },
    { title: 'Notification preferences' },
    { title: 'Time spent' },
    { title: 'Account privacy', value: 'Public' },
    { title: 'Close Friends' },
    { title: 'Blocked accounts' },
    { title: 'Hide story and live' },
    { title: 'Archiving and downloading' },
    { title: 'Language' },
    { title: 'Website permissions' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header Bar with Close Button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Settings and activity</Text>
        
        {/* Empty layout spacer view to perfectly keep the title centered */}
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {settingsOptions.map((item, index) => {
          if (item.isHeader) {
            return (
              <TouchableOpacity key={index} style={styles.accountCenterBox}>
                <Text style={styles.accountCenterTitle}>{item.title}</Text>
                <Text style={styles.accountCenterSub}>{item.subtitle}</Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity key={index} style={styles.rowItem}>
              <Text style={styles.rowText}>{item.title}</Text>
              {item.value && <Text style={styles.rowValue}>{item.value}</Text>}
            </TouchableOpacity>
          );
        })}

        {/* Separator block before Login section */}
        <View style={styles.sectionSeparator} />

        {/* Log Out Actions Section */}
        <View style={styles.loginSection}>
          <Text style={styles.sectionHeader}>Login</Text>
          
          <TouchableOpacity style={styles.loginRow}>
            <Text style={styles.blueText}>Add account</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginRow} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log out pavan_turuk</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    height: 52,
    borderBottomWidth: 0.5,
    borderBottomColor: '#dbdbdb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  closeButton: {
    paddingVertical: 6,
    paddingRight: 12,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#000',
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32, // Matches hit bounds of close button to anchor the center title perfectly
  },
  accountCenterBox: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e1e1e1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
  },
  accountCenterTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  accountCenterSub: {
    fontSize: 13,
    color: '#737373',
    marginTop: 4,
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  rowText: {
    fontSize: 15,
    color: '#000',
  },
  rowValue: {
    fontSize: 14,
    color: '#737373',
  },
  sectionSeparator: {
    height: 8,
    backgroundColor: '#f5f5f5',
    marginVertical: 10,
  },
  loginSection: {
    paddingBottom: 40,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#737373',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 5,
  },
  loginRow: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  blueText: {
    fontSize: 15,
    color: '#0095f6',
  },
  logoutText: {
    fontSize: 15,
    color: '#ed4956',
    fontWeight: '500',
  },
});