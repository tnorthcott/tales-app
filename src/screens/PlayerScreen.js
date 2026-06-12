import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import TalesCat from '../components/TalesCat';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';
import { useVoice } from '../context/VoiceContext';
import { synthesizeStory } from '../services/elevenlabs';
import { formatDuration } from '../utils/audioUtils';

const { width } = Dimensions.get('window');

const PHASE = {
  GENERATING: 'generating',
  READY: 'ready',
  PLAYING: 'playing',
  PAUSED: 'paused',
  FINISHED: 'finished',
  ERROR: 'error',
};

export default function PlayerScreen({ route, navigation }) {
  const { story } = route.params;
  const { voiceId, apiKey } = useVoice();

  const [phase, setPhase] = useState(PHASE.GENERATING);
  const [synthProgress, setSynthProgress] = useState(0);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const soundRef = useRef(null);
  const audioUriRef = useRef(null);
  const glowAnim = useRef(new Animated.Value(0.5)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const synthProgressAnim = useRef(new Animated.Value(0)).current;
  const noteAnim1 = useRef(new Animated.Value(0)).current;
  const noteAnim2 = useRef(new Animated.Value(0)).current;

  // Synthesize on mount
  useEffect(() => {
    synthesize();
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  async function synthesize() {
    setPhase(PHASE.GENERATING);
    setSynthProgress(0);
    try {
      const uri = await synthesizeStory(
        story.id,
        story.text,
        voiceId,
        apiKey,
        (p) => setSynthProgress(p)
      );
      audioUriRef.current = uri;
      setPhase(PHASE.READY);
    } catch (e) {
      setErrorMsg(e.message || 'Could not generate this story. Please check your settings.');
      setPhase(PHASE.ERROR);
    }
  }

  // Animate synth progress bar
  useEffect(() => {
    Animated.timing(synthProgressAnim, {
      toValue: synthProgress,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [synthProgress]);

  // Animate playback progress bar
  useEffect(() => {
    if (!duration) return;
    Animated.timing(progressAnim, {
      toValue: position / duration,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [position, duration]);

  // Glow pulse while playing
  useEffect(() => {
    if (phase !== PHASE.PLAYING) { glowAnim.setValue(0.5); return; }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
      ])
    );
    a.start();
    return () => a.stop();
  }, [phase]);

  // Floating music notes while playing
  useEffect(() => {
    if (phase !== PHASE.PLAYING) {
      noteAnim1.setValue(0); noteAnim2.setValue(0); return;
    }
    const a1 = Animated.loop(
      Animated.sequence([
        Animated.timing(noteAnim1, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(noteAnim1, { toValue: 0, duration: 100, useNativeDriver: true }),
      ])
    );
    const a2 = Animated.loop(
      Animated.sequence([
        Animated.delay(1100),
        Animated.timing(noteAnim2, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(noteAnim2, { toValue: 0, duration: 100, useNativeDriver: true }),
      ])
    );
    a1.start(); a2.start();
    return () => { a1.stop(); a2.stop(); };
  }, [phase]);

  const play = useCallback(async () => {
    if (!audioUriRef.current) return;
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, staysActiveInBackground: true });

      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUriRef.current },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;
          setPosition(status.positionMillis);
          if (status.durationMillis) setDuration(status.durationMillis);
          if (status.didJustFinish) {
            setPhase(PHASE.FINISHED);
            setPosition(0);
          }
        }
      );
      soundRef.current = sound;
      setPhase(PHASE.PLAYING);
    } catch (e) {
      Alert.alert('Playback error', 'Could not play this story.');
    }
  }, []);

  const pause = useCallback(async () => {
    await soundRef.current?.pauseAsync();
    setPhase(PHASE.PAUSED);
  }, []);

  const resume = useCallback(async () => {
    await soundRef.current?.playAsync();
    setPhase(PHASE.PLAYING);
  }, []);

  const restart = useCallback(async () => {
    if (soundRef.current) {
      await soundRef.current.setPositionAsync(0);
      await soundRef.current.playAsync();
      setPhase(PHASE.PLAYING);
    } else {
      await play();
    }
  }, [play]);

  const isPlaying = phase === PHASE.PLAYING;
  const isSleeping = phase === PHASE.PAUSED || phase === PHASE.READY || phase === PHASE.FINISHED;

  const synthBarWidth = synthProgressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const playBarWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: [0, width - spacing.lg * 2 - 32] });

  // ── Generating ───────────────────────────────────────────────────
  if (phase === PHASE.GENERATING) {
    return (
      <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
        <StarField />
        <SafeAreaView style={styles.safe}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backAbsolute}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <TalesCat size={180} mood="happy" />
          <Text style={styles.genTitle}>Creating your story...</Text>
          <Text style={styles.genSub}>
            Tales is reading {story.title}{'\n'}in your voice. Just a moment.
          </Text>
          <View style={styles.synthTrack}>
            <Animated.View style={[styles.synthFill, { width: synthBarWidth }]} />
          </View>
          <Text style={styles.genHint}>Only takes a moment · cached for next time</Text>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // ── Error ────────────────────────────────────────────────────────
  if (phase === PHASE.ERROR) {
    return (
      <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
        <StarField />
        <SafeAreaView style={styles.safe}>
          <TalesCat size={160} mood="happy" />
          <Text style={styles.genTitle}>Something went wrong</Text>
          <Text style={styles.errorMsg}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={synthesize}>
            <LinearGradient colors={['#A07FD4', '#7C5CBF']} style={styles.retryBtnGrad}>
              <Text style={styles.retryBtnText}>Try again</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsLink}>
            <Text style={styles.settingsLinkText}>Check API key in Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.settingsLink}>
            <Text style={styles.settingsLinkText}>‹ Go back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // ── Player ───────────────────────────────────────────────────────
  return (
    <LinearGradient colors={['#0D0A1E', '#0F0C2A', '#1A1040']} style={styles.gradient}>
      <StarField />

      {/* Glowing moon behind cat */}
      <Animated.View
        style={[
          styles.moonBg,
          {
            opacity: glowAnim.interpolate({ inputRange: [0.5, 1], outputRange: [0.1, 0.28] }),
          },
        ]}
      />

      <SafeAreaView style={[styles.safe, { justifyContent: 'flex-start' }]} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{story.title}</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Cat */}
          <View style={styles.catWrap}>
            <TalesCat size={200} mood={isPlaying ? 'happy' : 'happy'} sleeping={isSleeping} />

            {/* Floating music notes */}
            {isPlaying && (
              <>
                <Animated.View
                  style={[styles.note1, {
                    opacity: noteAnim1,
                    transform: [{ translateY: noteAnim1.interpolate({ inputRange: [0, 1], outputRange: [0, -50] }) }],
                  }]}
                >
                  <Text style={styles.noteText}>♪</Text>
                </Animated.View>
                <Animated.View
                  style={[styles.note2, {
                    opacity: noteAnim2,
                    transform: [{ translateY: noteAnim2.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }],
                  }]}
                >
                  <Text style={[styles.noteText, { fontSize: 26 }]}>♫</Text>
                </Animated.View>
              </>
            )}
          </View>

          {/* Story info */}
          <Text style={styles.storyEmoji}>{story.emoji}</Text>
          <Text style={styles.storyTitle}>{story.title}</Text>
          <Text style={styles.storyMeta}>
            ~{story.estimatedMinutes} min · Ages {story.ageRange}
          </Text>

          {/* Progress bar (shown once audio has loaded) */}
          {duration > 0 && (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, { width: playBarWidth }]} />
                <Animated.View
                  style={[
                    styles.progressDot,
                    { left: playBarWidth, transform: [{ scale: isPlaying ? glowAnim : 1 }] },
                  ]}
                />
              </View>
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>{formatDuration(position)}</Text>
                <Text style={styles.timeText}>{formatDuration(duration)}</Text>
              </View>
            </View>
          )}

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity style={styles.restartBtn} onPress={restart}>
              <Text style={styles.restartIcon}>↺</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={
                phase === PHASE.READY || phase === PHASE.FINISHED
                  ? play
                  : isPlaying
                  ? pause
                  : resume
              }
              activeOpacity={0.85}
            >
              <Animated.View style={[styles.playBtn, isPlaying && { shadowOpacity: glowAnim }]}>
                <LinearGradient
                  colors={isPlaying ? ['#FF8FA3', '#E06080'] : ['#A07FD4', '#7C5CBF']}
                  style={styles.playBtnGrad}
                >
                  <Text style={styles.playIcon}>
                    {isPlaying ? '⏸' : '▶'}
                  </Text>
                </LinearGradient>
              </Animated.View>
            </TouchableOpacity>

            <View style={{ width: 52 }} />
          </View>

          {phase === PHASE.READY && (
            <Text style={styles.readyHint}>Tap play to begin</Text>
          )}
          {phase === PHASE.FINISHED && (
            <Text style={styles.finishedText}>The end  🌙</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { alignItems: 'center', padding: spacing.lg, paddingBottom: 40 },

  moonBg: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#F4C842',
    top: '12%',
    alignSelf: 'center',
  },

  backAbsolute: { position: 'absolute', top: 56, left: spacing.md, padding: spacing.sm },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: { padding: spacing.sm, minWidth: 60 },
  backText: { color: colors.purpleLight, fontSize: fonts.sizes.lg, fontWeight: fonts.weights.semibold },
  headerTitle: {
    fontSize: fonts.sizes.md,
    fontWeight: fonts.weights.semibold,
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'center',
  },

  catWrap: { position: 'relative', marginBottom: spacing.md },
  note1: { position: 'absolute', top: 30, right: -12 },
  note2: { position: 'absolute', top: 60, left: -18 },
  noteText: {
    fontSize: 32,
    color: colors.gold,
    textShadowColor: '#F4C842',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },

  storyEmoji: { fontSize: 40, marginBottom: spacing.xs },
  storyTitle: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  storyMeta: { fontSize: fonts.sizes.sm, color: colors.textMuted, marginBottom: spacing.lg },

  progressWrap: { width: '100%', paddingHorizontal: spacing.md, marginBottom: spacing.lg },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    marginBottom: spacing.sm,
    position: 'relative',
    overflow: 'visible',
  },
  progressFill: { height: 6, backgroundColor: colors.gold, borderRadius: 3 },
  progressDot: {
    position: 'absolute',
    top: -5,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.gold,
    marginLeft: -8,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { fontSize: fonts.sizes.sm, color: colors.textMuted },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    marginBottom: spacing.lg,
  },
  restartBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.3)',
  },
  restartIcon: { fontSize: 26, color: colors.textSecondary },

  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
  },
  playBtnGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playIcon: { fontSize: 32, color: 'white', marginLeft: 4 },

  readyHint: { fontSize: fonts.sizes.sm, color: colors.textMuted, fontStyle: 'italic' },
  finishedText: {
    fontSize: fonts.sizes.lg,
    color: colors.gold,
    fontWeight: fonts.weights.semibold,
    letterSpacing: 1,
  },

  // Generating screen
  genTitle: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  genSub: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  synthTrack: {
    width: '75%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  synthFill: { height: 8, backgroundColor: colors.gold, borderRadius: 4 },
  genHint: { fontSize: fonts.sizes.xs, color: colors.textMuted, textAlign: 'center' },

  // Error screen
  errorMsg: {
    fontSize: fonts.sizes.md,
    color: colors.recordRed,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  retryBtn: { borderRadius: radius.xl, overflow: 'hidden', marginBottom: spacing.md },
  retryBtnGrad: { paddingVertical: spacing.md, paddingHorizontal: spacing.xxl },
  retryBtnText: { fontSize: fonts.sizes.md, fontWeight: fonts.weights.bold, color: 'white' },
  settingsLink: { padding: spacing.sm },
  settingsLinkText: { color: colors.textMuted, fontSize: fonts.sizes.sm, textDecorationLine: 'underline' },
});
