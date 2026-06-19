import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Toast from 'react-native-toast-message'; // Import Toast utility
import { createUserWithEmailAndPassword, getAuth } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const getInitials = (name) => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  const firstInitial = parts[0]?.[0] || '';
  const lastInitial = parts.length > 1 ? parts[parts.length - 1]?.[0] : '';
  return (firstInitial + lastInitial).toUpperCase();
};

const SignupScreen = ({ navigation }) => {
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const handleSignup = async () => {
    const { email, fullName, username, password } = form;

    if (!email || !fullName || !username || !password) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill in all fields',
      });
      return;
    }
    if (password.length < 6) {
      Toast.show({
        type: 'error',
        text1: 'Weak Password',
        text2: 'Password must be at least 6 characters',
      });
      return;
    }

    try {
      setLoading(true);

      const authInstance = getAuth();
      const userCredential = await createUserWithEmailAndPassword(
        authInstance,
        email.trim(),
        password
      );

      await userCredential.user.updateProfile({ displayName: fullName });

      await firestore()
        .collection('users')
        .doc(userCredential.user.uid)
        .set({
          uid: userCredential.user.uid,
          fullName,
          username: username.toLowerCase().trim(),
          email: email.toLowerCase().trim(),
          profilePicture: '',
          bio: '',
          followers: [],
          following: [],
          postsCount: 0,
          initial : getInitials(fullName),
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

      // Show success toast on successful creation
      Toast.show({
        type: 'success',
        text1: 'Account Created',
        text2: 'Welcome to Instagram!',
      });

      navigation.replace('Main');
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': 'This email is already registered.',
        'auth/invalid-email': 'Please enter a valid email.',
        'auth/weak-password': 'Password is too weak.',
      };
      Toast.show({
        type: 'error',
        text1: 'Signup Failed',
        text2: messages[error.code] || error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const inputFields = [
    {
      key: 'email',
      placeholder: 'Email address',
      keyboardType: 'email-address',
      autoCapitalize: 'none',
    },
    { key: 'fullName', placeholder: 'Full Name' },
    { key: 'username', placeholder: 'Username', autoCapitalize: 'none' },
    { key: 'password', placeholder: 'Password', secure: true },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.logo}>Instagram</Text>
        <Text style={styles.tagline}>
          Sign up to see photos and videos from your friends.
        </Text>

        {inputFields.map(({ key, placeholder, keyboardType, secure, autoCapitalize }) => (
          <TextInput
            key={key}
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor="#999"
            value={form[key]}
            onChangeText={val => handleChange(key, val)}
            keyboardType={keyboardType || 'default'}
            secureTextEntry={secure || false}
            autoCapitalize={autoCapitalize || 'sentences'}
          />
        ))}

        <Text style={styles.terms}>
          By signing up, you agree to our{' '}
          <Text style={styles.termsLink}>Terms</Text>,{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text> and{' '}
          <Text style={styles.termsLink}>Cookies Policy</Text>.
        </Text>

        <TouchableOpacity
          style={[styles.signupBtn, loading && styles.signupBtnDisabled]}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.signupBtnText}>Sign up</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginRow}>
          <Text style={styles.loginGray}>Have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Log in.</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignupScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  logo: { 
    fontSize: 42, 
    fontWeight: '400', 
    marginBottom: 16, 
    letterSpacing: 1 
  },
  tagline: {
    fontSize: 17,
    fontWeight: '600',
    color: '#8E8E8E',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  input: {
    width: '100%',
    backgroundColor: '#FAFAFA',
    borderColor: '#DBDBDB',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 48,
    fontSize: 14,
    color: '#262626',
    marginBottom: 12,
  },
  terms: {
    fontSize: 12,
    color: '#8E8E8E',
    textAlign: 'center',
    marginVertical: 16,
    lineHeight: 18,
  },
  termsLink: { 
    color: '#00376B', 
    fontWeight: '600' 
  },
  signupBtn: {
    width: '100%',
    backgroundColor: '#0095F6',
    paddingVertical: 13,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  signupBtnDisabled: {
    opacity: 0.7,
  },
  signupBtnText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 15 
  },
  loginRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#DBDBDB',
    paddingTop: 16,
    width: '100%',
    justifyContent: 'center',
  },
  loginGray: { 
    color: '#8E8E8E', 
    fontSize: 14 
  },
  loginLink: { 
    color: '#0095F6', 
    fontWeight: '700', 
    fontSize: 14 
  },
});