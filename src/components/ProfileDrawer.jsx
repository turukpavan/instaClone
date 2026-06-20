// src/components/ProfileDrawer.jsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
import { 
  Settings, 
  Archive, 
  Bookmark, 
  Clock, 
  QrCode,
  Users,
  Heart,
  Moon,
  LogOut 
} from 'lucide-react-native';

const MenuItem = ({ icon: Icon, label, onPress, right }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <Icon size={22} color="#262626" />
    <Text style={styles.menuLabel}>{label}</Text>
    {right && <View style={styles.menuRight}>{right}</View>}
  </TouchableOpacity>
);

const ProfileDrawer = (props) => {
  const [darkMode, setDarkMode] = React.useState(false);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.heading}>Menu</Text>

        {/* Top section */}
        <View style={styles.section}>
          <MenuItem icon={Settings}  label="Settings and privacy"  onPress={() => {}} />
          <MenuItem icon={Archive}   label="Archive"               onPress={() => {}} />
          <MenuItem icon={Bookmark}  label="Saved"                 onPress={() => {}} />
          <MenuItem icon={Clock}     label="Your activity"         onPress={() => {}} />
          <MenuItem icon={QrCode}    label="QR code"               onPress={() => {}} />
        </View>

        <View style={styles.divider} />

        {/* Second section */}
        <View style={styles.section}>
          <MenuItem icon={Users} label="Close Friends" onPress={() => {}} />
          <MenuItem icon={Heart} label="Favourites"    onPress={() => {}} />
          <MenuItem
            icon={Moon}
            label="Dark mode"
            right={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ true: '#262626' }}
                thumbColor="#fff"
              />
            }
          />
        </View>

        <View style={styles.divider} />

        {/* Logout */}
        <View style={styles.section}>
          <MenuItem icon={LogOut} label="Log out" onPress={() => {}} />
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileDrawer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#262626',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  section: {
    paddingVertical: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 16,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    color: '#262626',
  },
  menuRight: {
    marginLeft: 'auto',
  },
  divider: {
    height: 0.5,
    backgroundColor: '#DBDBDB',
    marginVertical: 4,
  },
});