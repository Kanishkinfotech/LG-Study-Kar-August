import React, { useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<'splash' | 'auth' | 'student'>('student');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (currentRoute === 'splash') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: '#1e3a8a' }]}>
        <StatusBar style="light" />
        <View style={styles.splashBox}>
          <Text style={styles.splashTitle}>Study Karnataka</Text>
          <Text style={styles.splashSubtitle}>KPSC • KAS • PSI Prep Platform</Text>
          <ActivityIndicator color="#FFFFFF" style={{ marginTop: 24 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Study Karnataka Mobile</Text>
        <Text style={styles.headerSubtitle}>Native Android & iOS Application Shell</Text>
      </View>

      {/* Navigation Tab Placeholder */}
      <View style={styles.navTabs}>
        <TouchableOpacity
          style={[styles.tabBtn, currentRoute === 'auth' && styles.tabActive]}
          onPress={() => setCurrentRoute('auth')}
        >
          <Text style={[styles.tabText, currentRoute === 'auth' && styles.tabTextActive]}>Auth Shell</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, currentRoute === 'student' && styles.tabActive]}
          onPress={() => setCurrentRoute('student')}
        >
          <Text style={[styles.tabText, currentRoute === 'student' && styles.tabTextActive]}>Student Shell</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Mobile Network Error</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => setErrorMessage(null)}>
              <Text style={styles.retryText}>Clear Error</Text>
            </TouchableOpacity>
          </View>
        ) : currentRoute === 'auth' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mobile Auth Route Shell</Text>
            <Text style={styles.cardBody}>
              Authentication (Login, OTP, Signup) mobile screens will be implemented in later development prompts.
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Student Navigation Shell</Text>
            <Text style={styles.cardBody}>
              Native screens for Study Plans, MCQ Practice, Test Series, and Downloads will be implemented in subsequent prompts.
            </Text>

            {isLoading ? (
              <ActivityIndicator color="#EF2323" style={{ marginTop: 16 }} />
            ) : (
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => setIsLoading(true)}>
                  <Text style={styles.btnSecondaryText}>Test Loading</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnDanger} onPress={() => setErrorMessage('Unable to connect to API server.')}>
                  <Text style={styles.btnDangerText}>Test Error</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f8fc',
  },
  splashBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#f59e0b',
    fontWeight: '600',
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e6eaf0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  navTabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e6eaf0',
    paddingHorizontal: 16,
  },
  tabBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#ef2323',
  },
  tabText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#ef2323',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e6eaf0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  btnSecondary: {
    backgroundColor: '#fff5e6',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  btnSecondaryText: {
    color: '#f59e0b',
    fontWeight: '600',
    fontSize: 13,
  },
  btnDanger: {
    backgroundColor: '#fdecec',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  btnDangerText: {
    color: '#ef2323',
    fontWeight: '600',
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: '#fdecec',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ef2323',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef2323',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 12,
  },
  retryBtn: {
    backgroundColor: '#ef2323',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 13,
  },
});
