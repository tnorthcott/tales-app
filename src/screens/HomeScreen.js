import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import TalesCat from '../components/TalesCat';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';
import { useVoice } from '../context/VoiceContext';
import stories from '../data/stories';

const { width } = Dimensions.get('window');

// Pick a featured story each night based on the day of the year
const featuredStory = stories[new Date().getDay() % stories.length];

export default function HomeScreen({ navigation }) {
  const { parentName } = useVoice();
  const catAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(180, [
      Animated.spring(catAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.spring(contentAnim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const greeting = getGreeting();

  return (
    <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
      <StarField />

      {/* Moon */}
      <View style={styles.moonWrap}>
        <View style={styles.moonGlow} />
        <View style={styles.moon} />
      </View>

      <SafeAreaView style={styles.safe}>
        {/* Settings */}
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.settingsIcon}>⚙</Text>
        </TouchableOpacity>

        <Animated.View
          style={[
            styles.catWrap,
            {
              opacity: catAnim,
              transform: [{ translateY: catAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
            },
          ]}
        >
          <TalesCat size={170} mood="happy" />
        </Animated.View>

        <Animated.View
          style={[
            styles.main,
            {
              opacity: contentAnim,
              transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
            },
          ]}
        >
          <Text style={styles.greeting}>{greeting}</Text>
          {!!parentName && (
            <Text style={styles.subtitle}>
              Your voice is ready, {parentName}
            </Text>
          )}
          <Text style={styles.appName}>Tales</Text>

          {/* Featured story card */}
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => navigation.navigate('Player', { story: featuredStory })}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['rgba(160,127,212,0.25)', 'rgba(124,92,191,0.12)']}
              style={styles.featuredGrad}
            >
              <View style={styles.featuredLeft}>
                <Text style={styles.featuredLabel}>Tonight's Story</Text>
                <Text style={styles.featuredEmoji}>{featuredStory.emoji}</Text>
                <Text style={styles.featuredTitle}>{featuredStory.title}</Text>
                <Text style={styles.featuredMeta}>
                  ~{featuredStory.estimatedMinutes} min · Ages {featuredStory.ageRange}
                </Text>
              </View>
              <View style={styles.featuredPlayBtn}>
                <Text style={styles.featuredPlayIcon}>▶</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Library button */}
          <TouchableOpacity
            style={styles.libraryBtn}
            onPress={() => navigation.navigate('Library')}
            activeOpacity={0.85}
          >
            <Text style={styles.libraryBtnText}>📚  Browse all {stories.length} stories</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 20 || h < 5) return 'Good evening ✨';
  if (h < 12) return 'Good morning ✨';
  return 'Good afternoon ✨';
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.lg },

  moonWrap: {
    position: 'absolute',
    top: 52,
    right: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moon: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#F4C842' },
  moonGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F4C842',
    opacity: 0.12,
  },

  settingsBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    padding: spacing.sm,
    zIndex: 10,
  },
  settingsIcon: { fontSize: 22, color: colors.textMuted },

  catWrap: { marginTop: spacing.xxl, marginBottom: spacing.sm },

  main: { width: '100%', alignItems: 'center' },

  greeting: { fontSize: fonts.sizes.md, color: colors.textMuted, marginBottom: 2 },
  subtitle: { fontSize: fonts.sizes.sm, color: colors.textSecondary, marginBottom: spacing.xs },
  appName: {
    fontSize: 52,
    fontWeight: fonts.weights.heavy,
    color: colors.textPrimary,
    letterSpacing: 6,
    marginBottom: spacing.lg,
    textShadowColor: '#A07FD4',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },

  featuredCard: {
    width: '100%',
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.3)',
    marginBottom: spacing.md,
    elevation: 6,
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  featuredGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  featuredLeft: { flex: 1 },
  featuredLabel: {
    fontSize: fonts.sizes.xs,
    fontWeight: fonts.weights.semibold,
    color: colors.gold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  featuredEmoji: { fontSize: 32, marginBottom: spacing.xs },
  featuredTitle: {
    fontSize: fonts.sizes.lg,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  featuredMeta: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  featuredPlayBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  featuredPlayIcon: { color: 'white', fontSize: 20, marginLeft: 4 },

  libraryBtn: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1.5,
    borderColor: 'rgba(160,127,212,0.3)',
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  libraryBtnText: {
    fontSize: fonts.sizes.md,
    fontWeight: fonts.weights.semibold,
    color: colors.textSecondary,
  },
});
