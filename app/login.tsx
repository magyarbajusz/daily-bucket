import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Text } from '@/components/ui/text';
import { postJson } from '@/utils/api';
import { setAuthToken } from '@/utils/auth';

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');

  function showAlert(title: string, message?: string) {
    setAlertTitle(title);
    setAlertMessage(message ?? '');
    setAlertVisible(true);
  }

  async function onSubmit() {
    if (mode === 'signup' && !name) {
      showAlert('Missing info', 'Enter your name.');
      return;
    }
    if (!email || !password) {
      showAlert('Missing info', 'Enter email and password.');
      return;
    }
    try {
      setSubmitting(true);
      const path = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload = mode === 'signup' ? { name, email, password } : { email, password };
      const { token } = await postJson<{ token: string }>(path, payload);
      await setAuthToken(token);
      console.log('Auth token saved:', token);
      // Force a re-render by navigating to a different route first
      router.replace('/(tabs)');
    } catch (e: any) {
      showAlert(mode === 'signup' ? 'Sign up failed' : 'Login failed', e?.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: 'Login' }} />
      <ThemedText type="title">Welcome {mode === 'signup' ? 'aboard!' : 'back!'}</ThemedText>
      <View style={styles.form}>
        {mode === 'signup' && (
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            placeholderTextColor="#ffffff"
            style={[styles.input, styles.inputWhite]}
          />
        )}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#ffffff"
          autoCapitalize="none"
          keyboardType="email-address"
          style={[styles.input, styles.inputWhite]}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor="#ffffff"
          secureTextEntry
          style={[styles.input, styles.inputWhite]}
        />
        <ThemedText onPress={submitting ? undefined : onSubmit} style={styles.button}>
          {submitting ? (mode === 'signup' ? 'Creating account…' : 'Signing in…') : mode === 'signup' ? 'Sign up' : 'Sign in'}
        </ThemedText>
        <Pressable onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          <ThemedText style={{ textAlign: 'center', marginTop: 8 }}>
            {mode === 'signup' ? 'Have an account? Sign in' : "New here? Create an account"}
          </ThemedText>
        </Pressable>
      </View>
      <AlertDialog open={alertVisible} onOpenChange={setAlertVisible}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              <Text type="title">{alertTitle}</Text>
            </AlertDialogTitle>
            {!!alertMessage && (
              <AlertDialogDescription>
                <Text>{alertMessage}</Text>
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>
              <Text style={{ color: 'white' }}>OK</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
    justifyContent: 'center',
  },
  form: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputWhite: {
    color: '#ffffff',
  },
  button: {
    marginTop: 8,
    textAlign: 'center',
    backgroundColor: '#007bff',
    color: 'white',
    paddingVertical: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
});


