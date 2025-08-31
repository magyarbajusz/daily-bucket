import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const AUTH_TOKEN_KEY = 'auth_token';

export async function getAuthToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      const value = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      console.log('getAuthToken (web):', value);
      return value ?? null;
    } else {
      const value = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      console.log('getAuthToken (native):', value);
      return value ?? null;
    }
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

export async function setAuthToken(token: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
      console.log('Token saved to AsyncStorage');
    } else {
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token, {
        keychainAccessible: SecureStore.ALWAYS,
      });
      console.log('Token saved to SecureStore');
    }
  } catch (error) {
    console.error('Error saving auth token:', error);
  }
}

export async function removeAuthToken(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      console.log('Token removed from AsyncStorage');
    } else {
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      console.log('Token removed from SecureStore');
    }
  } catch (error) {
    console.error('Error removing auth token:', error);
  }
}
