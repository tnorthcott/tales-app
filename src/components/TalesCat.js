import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Path,
  Polygon,
  Rect,
  G,
  Defs,
  RadialGradient,
  Stop,
  LinearGradient,
} from 'react-native-svg';

// Animated wrapper for SVG elements
const AnimatedG = Animated.createAnimatedComponent(G);

export default function TalesCat({ size = 200, mood = 'happy', sleeping = false }) {
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const tailAnim = useRef(new Animated.Value(0)).current;
  const purr = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 2000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Tail wag
    Animated.loop(
      Animated.sequence([
        Animated.timing(tailAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(tailAnim, { toValue: -1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    if (!sleeping) {
      // Blinking
      const blink = () => {
        Animated.sequence([
          Animated.delay(2500 + Math.random() * 2000),
          Animated.timing(blinkAnim, { toValue: 0.05, duration: 80, useNativeDriver: true }),
          Animated.timing(blinkAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
        ]).start(blink);
      };
      blink();
    }
  }, [sleeping]);

  const s = size;
  const cx = s / 2;

  // Eye height scale for blinking
  const leftEyeStyle = { transform: [{ scaleY: sleeping ? 0.08 : blinkAnim }] };
  const rightEyeStyle = { transform: [{ scaleY: sleeping ? 0.08 : blinkAnim }] };

  return (
    <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
      <Svg width={s} height={s} viewBox={`0 0 200 200`}>
        <Defs>
          <RadialGradient id="bodyGrad" cx="50%" cy="45%" r="55%">
            <Stop offset="0%" stopColor="#C4A8E8" />
            <Stop offset="100%" stopColor="#8B65BF" />
          </RadialGradient>
          <RadialGradient id="bellyGrad" cx="50%" cy="40%" r="55%">
            <Stop offset="0%" stopColor="#F0E4FF" />
            <Stop offset="100%" stopColor="#D4BAF0" />
          </RadialGradient>
          <RadialGradient id="faceGrad" cx="50%" cy="40%" r="55%">
            <Stop offset="0%" stopColor="#D4BAEE" />
            <Stop offset="100%" stopColor="#A07FD4" />
          </RadialGradient>
          <RadialGradient id="eyeGrad" cx="35%" cy="35%" r="60%">
            <Stop offset="0%" stopColor="#7FE8D4" />
            <Stop offset="70%" stopColor="#2EBFA0" />
            <Stop offset="100%" stopColor="#1A8F78" />
          </RadialGradient>
          <RadialGradient id="moonGrad" cx="40%" cy="35%" r="55%">
            <Stop offset="0%" stopColor="#FFE89A" />
            <Stop offset="100%" stopColor="#F4C842" />
          </RadialGradient>
        </Defs>

        {/* ── Shadow ── */}
        <Ellipse cx="100" cy="193" rx="38" ry="6" fill="#0D0A1E" opacity="0.35" />

        {/* ── Tail ── */}
        <Path
          d="M 128 158 Q 162 148 168 128 Q 174 108 158 102 Q 148 98 144 108 Q 140 118 148 122 Q 155 126 152 136 Q 148 148 130 152"
          fill="url(#bodyGrad)"
          stroke="#7C5CBF"
          strokeWidth="1.5"
        />
        {/* Tail tip */}
        <Circle cx="153" cy="101" r="7" fill="#FFB3C1" />

        {/* ── Body ── */}
        <Ellipse cx="100" cy="158" rx="40" ry="32" fill="url(#bodyGrad)" />
        {/* Belly patch */}
        <Ellipse cx="100" cy="158" rx="24" ry="20" fill="url(#bellyGrad)" />

        {/* ── Paws ── */}
        {/* Left paw */}
        <Ellipse cx="72" cy="184" rx="14" ry="9" fill="url(#bodyGrad)" />
        <Ellipse cx="70" cy="186" rx="5" ry="3.5" fill="#F0E4FF" />
        <Ellipse cx="76" cy="187" rx="5" ry="3.5" fill="#F0E4FF" />
        {/* Right paw */}
        <Ellipse cx="128" cy="184" rx="14" ry="9" fill="url(#bodyGrad)" />
        <Ellipse cx="126" cy="186" rx="5" ry="3.5" fill="#F0E4FF" />
        <Ellipse cx="132" cy="187" rx="5" ry="3.5" fill="#F0E4FF" />

        {/* ── Head ── */}
        <Circle cx="100" cy="95" r="46" fill="url(#faceGrad)" />

        {/* ── Ears ── */}
        {/* Left ear */}
        <Polygon points="62,60 54,28 82,52" fill="url(#bodyGrad)" />
        <Polygon points="65,57 60,36 79,54" fill="#FFB3C1" />
        {/* Right ear */}
        <Polygon points="138,60 146,28 118,52" fill="url(#bodyGrad)" />
        <Polygon points="135,57 140,36 121,54" fill="#FFB3C1" />

        {/* ── Forehead stripe ── */}
        <Path d="M 96 58 Q 100 52 104 58" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />
        <Path d="M 91 65 Q 100 56 109 65" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* ── Eyes ── */}
        {/* Left eye */}
        <AnimatedG style={leftEyeStyle}>
          <Circle cx="82" cy="90" r="12" fill="url(#eyeGrad)" />
          <Circle cx="82" cy="90" r="7" fill="#0D2B25" />
          <Circle cx="85" cy="87" r="3" fill="white" opacity="0.9" />
          <Circle cx="79" cy="93" r="1.5" fill="white" opacity="0.5" />
        </AnimatedG>
        {/* Eye outline */}
        <Circle cx="82" cy="90" r="12.5" fill="none" stroke="#7C5CBF" strokeWidth="1.5" />

        {/* Right eye */}
        <AnimatedG style={rightEyeStyle}>
          <Circle cx="118" cy="90" r="12" fill="url(#eyeGrad)" />
          <Circle cx="118" cy="90" r="7" fill="#0D2B25" />
          <Circle cx="121" cy="87" r="3" fill="white" opacity="0.9" />
          <Circle cx="115" cy="93" r="1.5" fill="white" opacity="0.5" />
        </AnimatedG>
        <Circle cx="118" cy="90" r="12.5" fill="none" stroke="#7C5CBF" strokeWidth="1.5" />

        {/* ── Nose ── */}
        <Polygon points="100,105 96,112 104,112" fill="#FF8FA3" />
        <Circle cx="100" cy="104" r="3.5" fill="#FF6B8A" />

        {/* ── Mouth ── */}
        {sleeping || mood === 'sleeping' ? (
          <Path d="M 96 114 Q 100 117 104 114" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : mood === 'happy' ? (
          <>
            <Path d="M 96 114 Q 94 120 90 118" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />
            <Path d="M 104 114 Q 106 120 110 118" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <Path d="M 93 115 Q 100 120 107 115" stroke="#9B7DC8" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}

        {/* ── Whiskers ── */}
        {/* Left whiskers */}
        <Path d="M 55 104 L 86 108" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <Path d="M 52 110 L 86 111" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <Path d="M 55 116 L 86 114" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        {/* Right whiskers */}
        <Path d="M 114 108 L 145 104" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <Path d="M 114 111 L 148 110" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
        <Path d="M 114 114 L 145 116" stroke="#C4B5E8" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />

        {/* ── Cheek blush ── */}
        <Ellipse cx="70" cy="106" rx="10" ry="6" fill="#FF8FA3" opacity="0.3" />
        <Ellipse cx="130" cy="106" rx="10" ry="6" fill="#FF8FA3" opacity="0.3" />

        {/* ── Moon charm (held) ── */}
        <Path
          d="M 46 155 Q 38 142 44 130 Q 50 118 62 122 Q 54 126 52 136 Q 50 146 58 152 Q 50 154 46 155 Z"
          fill="url(#moonGrad)"
        />
        <Circle cx="60" cy="120" r="2" fill="#FFE89A" opacity="0.8" />
        <Circle cx="62" cy="128" r="1.5" fill="#FFE89A" opacity="0.6" />
      </Svg>
    </Animated.View>
  );
}
