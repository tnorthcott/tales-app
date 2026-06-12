import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import StarField from '../components/StarField';
import { colors, fonts, spacing, radius } from '../theme';
import stories, { CATEGORIES } from '../data/stories';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.sm) / 2;

function StoryCard({ story, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(story)}
      activeOpacity={0.82}
    >
      <LinearGradient
        colors={['rgba(160,127,212,0.18)', 'rgba(61,42,138,0.12)']}
        style={styles.cardGrad}
      >
        <Text style={styles.cardEmoji}>{story.emoji}</Text>
        <Text style={styles.cardTitle} numberOfLines={2}>{story.title}</Text>
        <Text style={styles.cardMeta}>~{story.estimatedMinutes} min</Text>
        <Text style={styles.cardAge}>Ages {story.ageRange}</Text>
        <View style={styles.cardPlayBtn}>
          <Text style={styles.cardPlayIcon}>▶</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function LibraryScreen({ navigation }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = stories.filter((s) => {
    const matchesCategory = selectedCategory === 'all' || s.category === selectedCategory;
    const matchesSearch =
      !search.trim() ||
      s.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  function openStory(story) {
    navigation.navigate('Player', { story });
  }

  return (
    <LinearGradient colors={['#0D0A1E', '#1A1040', '#2D1B6E']} style={styles.gradient}>
      <StarField />
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Story Library</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search stories..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
          />
          {!!search && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category filter */}
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedCategory(item.id)}
              style={[styles.chip, selectedCategory === item.id && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, selectedCategory === item.id && styles.chipTextActive]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          style={styles.categoriesList}
        />

        {/* Story grid */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No stories found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <StoryCard story={item} onPress={openStory} />
          )}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },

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

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.25)',
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: fonts.sizes.md, color: colors.textPrimary, paddingVertical: spacing.sm },
  clearSearch: { color: colors.textMuted, fontSize: 14, padding: spacing.xs },

  categoriesList: { flexGrow: 0, marginBottom: spacing.sm },
  categories: { paddingHorizontal: spacing.md, gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.2)',
  },
  chipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  chipText: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  chipTextActive: { color: 'white', fontWeight: fonts.weights.semibold },

  grid: { padding: spacing.lg, paddingTop: spacing.sm, paddingBottom: 40 },
  row: { gap: spacing.sm, marginBottom: spacing.sm },

  card: {
    width: CARD_WIDTH,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(160,127,212,0.2)',
    elevation: 4,
    shadowColor: '#7C5CBF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  cardGrad: { padding: spacing.md, minHeight: 160 },
  cardEmoji: { fontSize: 36, marginBottom: spacing.xs },
  cardTitle: {
    fontSize: fonts.sizes.md,
    fontWeight: fonts.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  cardMeta: { fontSize: fonts.sizes.xs, color: colors.textMuted },
  cardAge: { fontSize: fonts.sizes.xs, color: colors.textMuted, marginBottom: spacing.sm },
  cardPlayBtn: {
    alignSelf: 'flex-end',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPlayIcon: { color: 'white', fontSize: 14, marginLeft: 3 },

  empty: { alignItems: 'center', marginTop: spacing.xxl },
  emptyText: { color: colors.textMuted, fontSize: fonts.sizes.md },
});
