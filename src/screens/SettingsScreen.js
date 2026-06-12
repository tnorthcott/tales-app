import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';
import { useVoice } from '../context/VoiceContext';
import { clearAllCache, deleteVoice } from '../services/elevenlabs';

export default function SettingsScreen({ navigation }) {
  const { apiKey, voiceId, parentName, updateApiKey, updateParentName, resetSetup } = useVoice();
  const [editingKey, setEditingKey] = useState(false);
  const [newKey, setNewKey] = useState(apiKey);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(parentName);

  async function saveApiKey() {
    const trimmed = newKey.trim();
    if (!trimmed) return;
    await updateApiKey(trimmed);
    setEditingKey(false);
  }

  async function saveName() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    await updateParentName(trimmed);
    setEditingName(false);
  }

  function confirmReRecordVoice() {
    Alert.alert(
      'Re-record your voice?',
      'This will delete your current voice clone and all cached story audio. You will need to record again.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Re-record', style: 'destructive', onPress: reRecordVoice },
      ]
    );
  }

  async function reRecordVoice() {
    try {
      if (voiceId && apiKey) {
        await deleteVoice(voiceId, apiKey).catch(() => {});
      }
      await clearAllCache();
      navigation.replace('VoiceSetup', { apiKey, parentName });
    } catch (e) {
      Alert.alert('Error', 'Could not reset voice. Please try again.');
    }
  }

  function confirmClearCache() {
    Alert.alert(
      'Clear story cache?',
      'All downloaded story audio will be deleted. Stories will be regenerated next time you play them.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear cache',
          onPress: async () => {
            await clearAllCache();
            Alert.alert('Done', 'Story cache cleared.');
          },
        },
      ]
    );
  }

  function confirmReset() {
    Alert.alert(
      'Reset Tales?',
      'This will delete your voice, all cached stories, and your API key. The app will return to the welcome screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset everything',
          style: 'destructive',
          onPress: async () => {
            if (voiceId && apiKey) await deleteVoice(voiceId, apiKey).catch(() => {});
            await clearAllCache();
            await resetSetup();
            navigation.replace('Onboarding');
          },
        },
      ]
    );
  }

  return (
    <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
      <StarField />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 60 }} />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

            {/* Voice section */}
            <Text style={styles.sectionLabel}>Your Voice</Text>
            <View style={styles.card}>
              <Row label="Voice status" value={voiceId ? '✓ Voice cloned' : '✗ Not set up'} valueColor={voiceId ? colors.teal : colors.recordRed} />
              {editingName ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={styles.input}
                    value={newName}
                    onChangeText={setNewName}
                    autoCapitalize="words"
                    returnKeyType="done"
                    onSubmitEditing={saveName}
                  />
                  <TouchableOpacity onPress={saveName} style={styles.saveBtn}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Row label="Your name" value={parentName || '—'} onPress={() => setEditingName(true)} actionLabel="Edit" />
              )}
              <TouchableOpacity style={styles.actionRow} onPress={confirmReRecordVoice}>
                <Text style={styles.actionLabel}>Re-record voice sample</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            </View>

            {/* API Key section */}
            <Text style={styles.sectionLabel}>ElevenLabs API Key</Text>
            <View style={styles.card}>
              {editingKey ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={newKey}
                    onChangeText={setNewKey}
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry
                    placeholder="sk-..."
                    placeholderTextColor={colors.textMuted}
                    returnKeyType="done"
                    onSubmitEditing={saveApiKey}
                  />
                  <TouchableOpacity onPress={saveApiKey} style={styles.saveBtn}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Row
                  label="API key"
                  value={apiKey ? `••••${apiKey.slice(-4)}` : 'Not set'}
                  onPress={() => setEditingKey(true)}
                  actionLabel="Edit"
                />
              )}
              <Text style={styles.hint}>
                Get your API key from elevenlabs.io → Profile → API Key
              </Text>
            </View>

            {/* Storage section */}
            <Text style={styles.sectionLabel}>Storage</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.actionRow} onPress={confirmClearCache}>
                <Text style={styles.actionLabel}>Clear story audio cache</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
              <Text style={styles.hint}>
                Frees up space. Stories will be regenerated next time you play them.
              </Text>
            </View>

            {/* Danger zone */}
            <Text style={styles.sectionLabel}>Reset</Text>
            <View style={[styles.card, styles.dangerCard]}>
              <TouchableOpacity style={styles.actionRow} onPress={confirmReset}>
                <Text style={[styles.actionLabel, { color: colors.recordRed }]}>
                  Reset Tales completely
                </Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
              <Text style={styles.hint}>
                Removes your voice, all cached audio, and your API key.
              </Text>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function Row({ label, value, valueColor, onPress, actionLabel }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={[styles.rowValue, valueColor && { color: valueColor }]}>{value}</Text>
        {!!onPress && (
          <TouchableOpacity onPress={onPress}>
            <Text style={styles.rowAction}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: 60 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: { padding: spacing.sm, minWidth: 60 },
  backText: { color: colors.purpleLight, fontSize: fonts.sizes.lg, fontWeight: fonts.weights.semibold },
  headerTitle: { fontSize: fonts.sizes.lg, fontWeight: fonts.weights.bold, color: colors.textPrimary },

  sectionLabel: {
    fontSize: fonts.sizes.xs,
    fontWeight: fonts.weights.semibold,
    color: colors.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.2)',
    overflow: 'hidden',
  },
  dangerCard: { borderColor: 'rgba(255,71,87,0.2)' },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  rowLabel: { fontSize: fonts.sizes.md, color: colors.textSecondary },
  rowValue: { fontSize: fonts.sizes.md, color: colors.textMuted },
  rowAction: { fontSize: fonts.sizes.sm, color: colors.purpleLight, fontWeight: fonts.weights.semibold },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  actionLabel: { fontSize: fonts.sizes.md, color: colors.textSecondary },
  chevron: { fontSize: fonts.sizes.lg, color: colors.textMuted },

  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fonts.sizes.md,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.4)',
  },
  saveBtn: {
    backgroundColor: colors.purple,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  saveBtnText: { color: 'white', fontWeight: fonts.weights.semibold, fontSize: fonts.sizes.sm },

  hint: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    lineHeight: 18,
  },
});
