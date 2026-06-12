import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const STAR_COUNT = 60;

function seededRandom(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  id: i,
  x: seededRandom(i * 3) * width,
  y: seededRandom(i * 7) * height * 0.75,
  size: seededRandom(i * 11) * 2.5 + 0.5,
  delay: seededRandom(i * 13) * 3000,
  duration: seededRandom(i * 17) * 2000 + 2000,
}));

function Star({ star }) {
  const opacity = useRef(new Animated.Value(seededRandom(star.id * 19) * 0.5 + 0.2)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: star.duration,
          delay: star.delay,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: seededRandom(star.id * 23) * 0.3 + 0.1,
          duration: star.duration,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.star,
        {
          left: star.x,
          top: star.y,
          width: star.size,
          height: star.size,
          borderRadius: star.size / 2,
          opacity,
        },
      ]}
    />
  );
}

export default function StarField() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {STARS.map((star) => (
        <Star key={star.id} star={star} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
