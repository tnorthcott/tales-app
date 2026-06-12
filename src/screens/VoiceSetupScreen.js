import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import TalesCat from '../components/TalesCat';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';
import { useVoice } from '../context/VoiceContext';
import { cloneVoice } from '../services/elevenlabs';
import { formatDuration, generateId } from '../utils/audioUtils';

// A paragraph chosen to capture a good range of vocal qualities for cloning
const READING_PROMPT =
  `Once upon a time, in a land where the stars shone bright and the moon smiled warmly down on the world below, there lived a family who loved stories more than anything. Every night, as the day grew quiet, the youngest would ask: "Tell me a story." And so the stories would begin — full of dragons and fairies, brave little children and wise old animals, and the kind of magic that only happens when the world is still and ready to dream. And all was well.`;

const MIN_SECONDS = 20;

export default function VoiceSetupScreen({ route, navigation }) {
  const { apiKey, parentName: routeName } = route.params || {};
  const { saveSetup } = useVoice();

  const [phase, setPhase] = useState('intro'); // intro | countdown | recording | review | uploading | done
  const [countdown, setCountdown] = useState(3);
  const [duration, setDuration] = useState(0);
  const [recordingUri, setRecordingUri] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const recordingRef = useRef(null);
  const intervalRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveAnims = useRef(Array.from({ length: 7 }, () => new Animated.Value(0.3))).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Pulse while recording
  useEffect(() => {
    if (phase !== 'recording') { pulseAnim.setValue(1); return; }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [phase]);

  // Waveform
  useEffect(() => {
    if (phase !== 'recording') { waveAnims.forEach((a) => a.setValue(0.3)); return; }
    const anims = waveAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 90),
          Animated.timing(anim, { toValue: 0.3 + Math.random() * 0.7, duration: 350 + i * 60, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0.3, duration: 350 + i * 60, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [phase]);

  // Upload progress bar animation
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: uploadProgress,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [uploadProgress]);

  const startCountdown = useCallback(() => {
    setPhase('countdown');
    setCountdown(3);
    let c = 3;
    const t = setInterval(() => {
      c -= 1;
      setCountdown(c);
      if (c === 0) { clearInterval(t); beginRecording(); }
    }, 1000);
  }, []);

  const beginRecording = useCallback(async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Microphone needed', 'Please allow microphone access in Settings to continue.');
        setPhase('intro');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = recording;
      setPhase('recording');
      setDuration(0);
      intervalRef.current = setInterval(async () => {
        const s = await recordingRef.current?.getStatusAsync();
        if (s?.isRecording) setDuration(s.durationMillis);
      }, 500);
    } catch (e) {
      Alert.alert('Error', 'Could not start recording. Please try again.');
      setPhase('intro');
    }
  }, []);

  const stopRecording = useCallback(async () => {
    clearInterval(intervalRef.current);
    if (!recordingRef.current) return;
    if (duration < MIN_SECONDS * 1000) {
      Alert.alert(
        'Too short',
        `Please record at least ${MIN_SECONDS} seconds so the AI can capture your voice properly.`
      );
      return;
    }
    await recordingRef.current.stopAndUnloadAsync();
    const uri = recordingRef.current.getURI();
    recordingRef.current = null;
    setRecordingUri(uri);
    setPhase('review');
  }, [duration]);

  const upload = useCallback(async () => {
    setPhase('uploading');
    setError('');
    setUploadProgress(0);

    // Simulate upload progress milestones
    setUploadProgress(0.2);
    try {
      const voiceId = await cloneVoice(recordingUri, apiKey, routeName || 'Parent');
      setUploadProgress(0.9);
      await saveSetup({ apiKey, voiceId, parentName: routeName || 'Parent' });
      setUploadProgress(1);
      setPhase('done');
    } catch (e) {
      setError(e.message || 'Something went wrong. Please check your API key and try again.');
      setPhase('review');
    }
  }, [recordingUri, apiKey, routeName, saveSetup]);

  const reRecord = useCallback(() => {
    setRecordingUri(null);
    setDuration(0);
    setPhase('intro');
  }, []);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    };
  }, []);

  // ── Done ──────────────────────────────────────────────────────────
  if (phase === 'done') {
    return (
      <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
        <StarField />
        <SafeAreaView style={styles.safe}>
          <TalesCat size={180} mood="happy" />
          <Text style={styles.doneTitle}>Voice saved! 🎉</Text>
          <Text style={styles.doneBody}>
            Your voice is ready. Tales will now use it to read every story in the library.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.replace('Home')}
          >
            <LinearGradient colors={['#F4C842', '#E0A800']} style={styles.primaryBtnGrad}>
              <Text style={[styles.primaryBtnText, { color: '#1A1040' }]}>Browse the story library  →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // ── Uploading ─────────────────────────────────────────────────────
  if (phase === 'uploading') {
    const barWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
    return (
      <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
        <StarField />
        <SafeAreaView style={styles.safe}>
          <TalesCat size={160} mood="happy" />
          <Text style={styles.uploadTitle}>Creating your voice...</Text>
          <Text style={styles.uploadBody}>
            The AI is learning how you sound. This takes about 30 seconds.
          </Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]} />
          </View>
          <Text style={styles.uploadHint}>Please keep the app open</Text>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
      <StarField />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            {phase === 'intro' && (
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Text style={styles.backText}>‹ Back</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.headerTitle}>Record your voice</Text>
            <View style={{ width: 60 }} />
          </View>

          <TalesCat size={130} mood={phase === 'recording' ? 'excited' : 'happy'} />

          {/* Intro */}
          {(phase === 'intro' || phase === 'countdown') && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Read this passage aloud</Text>
              <Text style={styles.sectionSub}>
                Read it slowly and naturally, as if telling a story to your child. Aim for at least 30 seconds.
              </Text>
              <View style={styles.promptBox}>
                <Text style={styles.promptText}>{READING_PROMPT}</Text>
              </View>
            </View>
          )}

          {/* Countdown */}
          {phase === 'countdown' && (
            <View style={styles.centreBlock}>
              <Text style={styles.countdownNum}>{countdown}</Text>
              <Text style={styles.countdownLabel}>Get ready...</Text>
            </View>
          )}

          {/* Recording */}
          {phase === 'recording' && (
            <>
              <View style={styles.promptBox}>
                <Text style={styles.promptText}>{READING_PROMPT}</Text>
              </View>
              <View style={styles.waveform}>
                {waveAnims.map((a, i) => (
                  <Animated.View
                    key={i}
                    style={[styles.waveBar, { transform: [{ scaleY: a }] }]}
                  />
                ))}
              </View>
              <Text style={styles.timer}>{formatDuration(duration)}</Text>
            </>
          )}

          {/* Review */}
          {phase === 'review' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recording complete</Text>
              <Text style={styles.sectionSub}>
                {formatDuration(duration)} recorded — that's great! When you're happy, tap below to create your AI voice.
              </Text>
              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </View>
          )}

          {/* Record / Stop button */}
          {(phase === 'intro' || phase === 'countdown' || phase === 'recording') && (
            <View style={styles.recordArea}>
              {phase === 'recording' ? (
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <TouchableOpacity onPress={stopRecording} activeOpacity={0.85}>
                    <LinearGradient colors={[colors.recordRedGlow, colors.recordRed]} style={styles.recordBtn}>
                      <View style={styles.stopSquare} />
                      <Text style={styles.recordBtnLabel}>Stop</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              ) : (
                <TouchableOpacity
                  onPress={startCountdown}
                  disabled={phase === 'countdown'}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={phase === 'countdown' ? ['#555', '#444'] : ['#A07FD4', '#7C5CBF']}
                    style={styles.recordBtn}
                  >
                    <Text style={styles.micIcon}>🎙</Text>
                    <Text style={styles.recordBtnLabel}>
                      {phase === 'countdown' ? `${countdown}` : 'Start Recording'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Review actions */}
          {phase === 'review' && (
            <View style={styles.reviewActions}>
              <TouchableOpacity style={styles.primaryBtn} onPress={upload}>
                <LinearGradient colors={['#A07FD4', '#7C5CBF']} style={styles.primaryBtnGrad}>
                  <Text style={styles.primaryBtnText}>✨  Create my AI voice</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity onPress={reRecord} style={styles.reRecordBtn}>
                <Text style={styles.reRecordText}>Record again</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { alignItems: 'center', padding: spacing.lg, paddingBottom: 60 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: spacing.md,
  },
  backBtn: { padding: spacing.sm, minWidth: 60 },
  backText: { color: colors.purpleLight, fontSize: fonts.sizes.lg, fontWeight: fonts.weights.semibold },
  headerTitle: { fontSize: fonts.sizes.lg, fontWeight: fonts.weights.bold, color: colors.textPrimary },

  section: { width: '100%', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
  sectionTitle: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  sectionSub: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.md,
  },

  promptBox: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.3)',
    padding: spacing.md,
    marginBottom: spacing.md,
    width: '100%',
  },
  promptText: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    lineHeight: 28,
    fontStyle: 'italic',
    textAlign: 'center',
  },

  centreBlock: { alignItems: 'center', marginVertical: spacing.lg },
  countdownNum: { fontSize: 72, fontWeight: fonts.weights.heavy, color: colors.gold },
  countdownLabel: { fontSize: fonts.sizes.md, color: colors.textSecondary },

  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    gap: 6,
    marginBottom: spacing.sm,
  },
  waveBar: { width: 5, height: 44, borderRadius: 3, backgroundColor: colors.purpleLight },
  timer: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.bold,
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: spacing.md,
  },

  recordArea: { alignItems: 'center', marginVertical: spacing.lg },
  recordBtn: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  micIcon: { fontSize: 48, marginBottom: 4 },
  recordBtnLabel: { fontSize: fonts.sizes.sm, color: 'white', fontWeight: fonts.weights.semibold },
  stopSquare: { width: 36, height: 36, borderRadius: 6, backgroundColor: 'white', marginBottom: 8 },

  reviewActions: { width: '100%', gap: spacing.md, alignItems: 'center' },
  primaryBtn: { width: '100%', borderRadius: radius.xl, overflow: 'hidden' },
  primaryBtnGrad: { paddingVertical: spacing.lg, alignItems: 'center' },
  primaryBtnText: { fontSize: fonts.sizes.lg, fontWeight: fonts.weights.bold, color: 'white' },
  reRecordBtn: { padding: spacing.sm },
  reRecordText: { color: colors.textMuted, fontSize: fonts.sizes.sm, textDecorationLine: 'underline' },

  errorText: {
    color: colors.recordRed,
    fontSize: fonts.sizes.sm,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    lineHeight: 22,
  },

  // Uploading
  uploadTitle: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  uploadBody: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  progressTrack: {
    width: '80%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: { height: 8, backgroundColor: colors.gold, borderRadius: 4 },
  uploadHint: { fontSize: fonts.sizes.sm, color: colors.textMuted },

  // Done
  doneTitle: {
    fontSize: fonts.sizes.xxl,
    fontWeight: fonts.weights.heavy,
    color: colors.gold,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  doneBody: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
});
