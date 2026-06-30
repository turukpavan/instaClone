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
  StatusBar,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { registerUser, getSignupErrorMessage } from '../services/authService';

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

      // ✅ FIX: Clean abstracted execution line. Clean view architecture!
      await registerUser(form);

      Toast.show({
        type: 'success',
        text1: 'Account Created',
        text2: 'Welcome to Instagram!',
      });

    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Signup Failed',
        text2: getSignupErrorMessage(error.code),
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
      textContentType: 'emailAddress',
    },
    { 
      key: 'fullName', 
      placeholder: 'Full Name',
      autoCapitalize: 'words',
      textContentType: 'name',
    },
    { 
      key: 'username', 
      placeholder: 'Username', 
      autoCapitalize: 'none',
      textContentType: 'username',
    },
    { 
      key: 'password', 
      placeholder: 'Password', 
      secure: true,
      textContentType: 'newPassword',
    },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.logo}>Instagram</Text>
        <Text style={styles.tagline}>
          Sign up to see photos and videos from your friends.
        </Text>

        {inputFields.map(({ key, placeholder, keyboardType, secure, autoCapitalize, textContentType }) => (
          <TextInput
            key={key}
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor="#999"
            value={form[key]}
            onChangeText={val => handleChange(key, val)}
            keyboardType={keyboardType || 'default'}
            secureTextEntry={secure || false}
            autoCapitalize={autoCapitalize || 'none'}
            autoCorrect={false} // Prevents unwanted platform text corrections
            textContentType={textContentType}
            editable={!loading}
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
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.signupBtnText}>Sign up</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginRow}>
          <Text style={styles.loginGray}>Have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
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
    backgroundColor: '#fff',
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  logo: { 
    fontSize: 42, 
    fontWeight: '400', 
    marginBottom: 16, 
    letterSpacing: 1,
    color: '#000',
  },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E8E',
    textAlign: 'center',
    marginBottom: 24,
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
    paddingVertical: 0,
  },
  terms: {
    fontSize: 12,
    color: '#8E8E8E',
    textAlign: 'center',
    marginVertical: 16,
    lineHeight: 18,
    paddingHorizontal: 10,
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
    marginBottom: 24,
    height: 48,
    justifyContent: 'center',
  },
  signupBtnDisabled: {
    backgroundColor: '#A8D4FB',
  },
  signupBtnText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 15 
  },
  loginRow: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#DBDBDB',
    paddingTop: 20,
    width: '100%',
    justifyContent: 'center',
    marginTop: 'auto',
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