import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import TalesCat from '../components/TalesCat';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    emoji: '🎙',
    title: 'Your voice,\ntheir favourite story',
    body: "Tales uses AI to clone your voice from a short recording. Once set up, your voice will read any bedtime story in our library — even when you're not there.",
  },
  {
    emoji: '📚',
    title: 'A library full\nof magic',
    body: 'Browse classic tales and brand-new stories. Tap one and Tales will generate it in your voice, ready to play whenever your child needs it.',
  },
  {
    emoji: '✨',
    title: 'Ready in\ntwo steps',
    body: "You'll need a free ElevenLabs account for the AI voice technology, then you'll record a 30-second voice sample. That's it — you're done.",
  },
];

export default function OnboardingScreen({ navigation }) {
  const [page, setPage] = useState(0);
  const [apiKey, setApiKey] = useState('');
  const [parentName, setParentName] = useState('');
  const [showApiSetup, setShowApiSetup] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const catAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(catAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }).start();
  }, []);

  function animateTo(nextPage) {
    Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setPage(nextPage);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    });
  }

  function handleNext() {
    if (page < STEPS.length - 1) {
      animateTo(page + 1);
    } else {
      setShowApiSetup(true);
    }
  }

  function handleContinue() {
    if (!apiKey.trim()) return;
    navigation.replace('VoiceSetup', {
      apiKey: apiKey.trim(),
      parentName: parentName.trim() || 'Parent',
    });
  }

  if (showApiSetup) {
    return (
      <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
        <StarField />
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
              <Animated.View style={{ opacity: catAnim, transform: [{ scale: catAnim }] }}>
                <TalesCat size={130} mood="happy" />
              </Animated.View>

              <Text style={styles.setupTitle}>Almost there!</Text>
              <Text style={styles.setupBody}>
                Tales uses ElevenLabs for AI voice technology. You'll need a free account and API key to continue.
              </Text>

              <View style={styles.stepBox}>
                <Text style={styles.stepNum}>1</Text>
                <Text style={styles.stepText}>
                  Go to <Text style={styles.link}>elevenlabs.io</Text> and create a free account
                </Text>
              </View>
              <View style={styles.stepBox}>
                <Text style={styles.stepNum}>2</Text>
                <Text style={styles.stepText}>
                  Go to Profile → API Key and copy your key
                </Text>
              </View>
              <View style={styles.stepBox}>
                <Text style={styles.stepNum}>3</Text>
                <Text style={styles.stepText}>Paste it below and you're ready</Text>
              </View>

              <Text style={styles.inputLabel}>Your name (so we know whose voice this is)</Text>
              <TextInput
                style={styles.input}
                value={parentName}
                onChangeText={setParentName}
                placeholder="e.g. Mum  or  Dad"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                returnKeyType="next"
              />

              <Text style={styles.inputLabel}>ElevenLabs API Key</Text>
              <TextInput
                style={styles.input}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="sk-..."
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                secureTextEntry
              />

              <TouchableOpacity
                style={[styles.primaryBtn, !apiKey.trim() && styles.btnDisabled]}
                onPress={handleContinue}
                disabled={!apiKey.trim()}
              >
                <LinearGradient colors={['#A07FD4', '#7C5CBF']} style={styles.primaryBtnGrad}>
                  <Text style={styles.primaryBtnText}>Continue →  Record my voice</Text>
                </LinearGradient>
              </TouchableOpacity>

              <Text style={styles.note}>
                Your API key is stored only on this device and never shared.
              </Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const step = STEPS[page];

  return (
    <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
      <StarField />
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.catWrap, { opacity: catAnim, transform: [{ scale: catAnim }] }]}>
          <TalesCat size={150} mood="happy" />
        </Animated.View>

        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.emoji}>{step.emoji}</Text>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.body}>{step.body}</Text>
        </Animated.View>

        {/* Dots */}
        <View style={styles.dots}>
          {STEPS.map((_, i) => (
            <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.buttonRow}>
          {page > 0 && (
            <TouchableOpacity onPress={() => animateTo(page - 1)} style={styles.backBtn}>
              <Text style={styles.backBtnText}>‹ Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <LinearGradient colors={['#A07FD4', '#7C5CBF']} style={styles.nextBtnGrad}>
              <Text style={styles.nextBtnText}>
                {page === STEPS.length - 1 ? "Let's begin" : 'Next  ›'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg },
  scroll: { alignItems: 'center', padding: spacing.lg, paddingBottom: 60 },

  catWrap: { marginTop: spacing.lg },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md },
  emoji: { fontSize: 56, marginBottom: spacing.md },
  title: {
    fontSize: fonts.sizes.xxl,
    fontWeight: fonts.weights.heavy,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: spacing.md,
  },
  body: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },

  dots: { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.nightSurface,
  },
  dotActive: { backgroundColor: colors.gold, width: 24 },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  backBtn: { padding: spacing.md },
  backBtnText: { color: colors.textMuted, fontSize: fonts.sizes.md },
  nextBtn: { flex: 1, borderRadius: radius.xl, overflow: 'hidden' },
  nextBtnGrad: { paddingVertical: spacing.lg, alignItems: 'center' },
  nextBtnText: { fontSize: fonts.sizes.lg, fontWeight: fonts.weights.bold, color: 'white' },

  // API setup styles
  setupTitle: {
    fontSize: fonts.sizes.xxl,
    fontWeight: fonts.weights.heavy,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  setupBody: {
    fontSize: fonts.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  stepBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    width: '100%',
    gap: spacing.sm,
  },
  stepNum: {
    fontSize: fonts.sizes.md,
    fontWeight: fonts.weights.heavy,
    color: colors.gold,
    width: 24,
  },
  stepText: { flex: 1, fontSize: fonts.sizes.md, color: colors.textSecondary, lineHeight: 22 },
  link: { color: colors.purpleLight, textDecorationLine: 'underline' },

  inputLabel: {
    alignSelf: 'flex-start',
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(160,127,212,0.4)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fonts.sizes.md,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  primaryBtn: { width: '100%', borderRadius: radius.xl, overflow: 'hidden', marginTop: spacing.lg },
  btnDisabled: { opacity: 0.5 },
  primaryBtnGrad: { paddingVertical: spacing.lg, alignItems: 'center' },
  primaryBtnText: { fontSize: fonts.sizes.lg, fontWeight: fonts.weights.bold, color: 'white' },
  note: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 18,
  },
});
