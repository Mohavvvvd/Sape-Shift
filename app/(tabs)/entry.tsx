import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ArrowRight,
  Flame,
  Gamepad2,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Trophy,
  Zap,
} from 'lucide-react-native';
import { MotiView } from 'moti';
import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

const SOCIAL_ICONS = { Instagram, Linkedin, Github, Mail, Globe };
const SOCIAL_URLS: Record<keyof typeof SOCIAL_ICONS, string> = {
  Instagram: 'https://instagram.com/mohavvvvd',
  Linkedin: 'https://linkedin.com/in/mohamed-ghoul-2b3b9820b',
  Github: 'https://github.com/mohavvvvd',
  Mail: 'mailto:mohavvvvd.2021@gmail.com',
  Globe: 'https://mohavvvvd.netlify.app',
};

const FloatingOrb = ({ style, floatAnim, rotate }: any) => (
  <Animated.View
    style={[
      styles.floatingOrb,
      style,
      { transform: [{ translateY: floatAnim }, { rotate }] },
    ]}
  />
);

const SocialButton = ({ Icon, url }: { Icon: any; url: string }) => {
  const handlePress = () => Linking.openURL(url).catch(console.error);
  return (
    <TouchableOpacity style={styles.iconButton} onPress={handlePress}>
      <Icon color="#00f0ff" size={24} />
    </TouchableOpacity>
  );
};

const EntryPage = () => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;

    const animateFloating = () => {
      if (!mounted) return;
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 5000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 5000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => animateFloating());
    };

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    animateFloating();

    return () => {
      mounted = false;
      floatAnim.stopAnimation();
      scaleAnim.stopAnimation();
      fadeAnim.stopAnimation();
    };
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -25],
  });
  const rotate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });
  const rotateReverse = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-10deg'],
  });

  const handleStart = () => {
    Vibration.vibrate(50);
    router.push('/(tabs)');
  };

  const socialButtons = useMemo(
    () =>
      Object.entries(SOCIAL_ICONS).map(([key, Icon]) => (
        <SocialButton key={key} Icon={Icon} url={SOCIAL_URLS[key as keyof typeof SOCIAL_URLS]} />
      )),
    []
  );

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <LinearGradient colors={['#050010', '#0d0128', '#050010']} style={StyleSheet.absoluteFill} />

      {/* Overlay glow */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={['rgba(160, 32, 240, 0.15)', 'rgba(0, 240, 255, 0.1)', 'rgba(0, 123, 255, 0.15)']}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Floating orbs */}
      <FloatingOrb style={styles.orb1} floatAnim={translateY} rotate={rotate} />
      <FloatingOrb style={styles.orb2} floatAnim={translateY} rotate={rotateReverse} />
      <FloatingOrb style={styles.orb3} floatAnim={translateY} rotate={rotate} />

      {/* Main content */}
      <View style={styles.centerWrapper}>
        <Animated.View style={[styles.mainContainer, { transform: [{ scale: scaleAnim }], opacity: fadeAnim }]}>
          {/* Logo */}
          <MotiView from={{ opacity: 0, translateY: -50 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'spring', damping: 10, delay: 200 }} style={styles.logoContainer}>
            <Image source={require('../../assets/images/All.png')} style={styles.logoImage} resizeMode="contain" />
            <Text style={styles.logoText}>NEONSPHERE</Text>
          </MotiView>

          {/* Title & Subtitle */}
          <MotiView from={{ opacity: 0, translateY: 30 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'spring', damping: 10, delay: 400 }} style={styles.textContainer}>
            <Text style={styles.title}>Shape Matcher</Text>
            <Text style={styles.subtitle}>Match shapes, build incredible combos, and dominate the leaderboard!</Text>
          </MotiView>

          {/* Stats */}
          <MotiView from={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 10, delay: 600 }} style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Zap color="#00f0ff" size={28} />
              <Text style={styles.statLabel}>Fast Paced</Text>
            </View>
            <View style={styles.statItem}>
              <Flame color="#a020f0" size={28} />
              <Text style={styles.statLabel}>Combo System</Text>
            </View>
            <View style={styles.statItem}>
              <Trophy color="#007bff" size={28} />
              <Text style={styles.statLabel}>Leaderboard</Text>
            </View>
          </MotiView>

          {/* Start Button */}
          <MotiView from={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 10, delay: 800 }}>
            <TouchableOpacity style={styles.startButton} onPress={handleStart}>
              <LinearGradient colors={['#00f0ff', '#a020f0']} style={styles.buttonGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Gamepad2 color="white" size={22} style={{ marginRight: 10 }} />
                <Text style={styles.buttonText}>Start Playing</Text>
                <ArrowRight color="white" size={22} style={{ marginLeft: 10 }} />
              </LinearGradient>
            </TouchableOpacity>
          </MotiView>

          {/* Socials */}
          <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'spring', damping: 10, delay: 1000 }} style={styles.socialContainer}>
            <Text style={styles.socialTitle}>Connect with us</Text>
            <View style={styles.socialRow}>{socialButtons}</View>
          </MotiView>

          {/* Footer */}
          <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ type: 'timing', duration: 1000, delay: 1200 }}>
            <Text style={styles.footerText}>© {new Date().getFullYear()} Shape Matcher</Text>
          </MotiView>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050010' }, // solid base for gradient
  centerWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  mainContainer: {
    padding: 30,
    borderRadius: 30,
    alignItems: 'center',
    width: '100%',
    maxWidth: 450,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
    shadowColor: '#00f0ff',
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
    backgroundColor: 'rgba(5, 0, 16, 0.95)', 
    shadowOffset: { width: 0, height: 10 },
  },
  logoContainer: {
    marginBottom: 20,
    alignItems: 'center',
    padding: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  logoImage: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
  logoText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#00f0ff',
    textShadowColor: '#a020f0',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    letterSpacing: 2,
    textAlign: 'center',
  },
  textContainer: { alignItems: 'center', marginBottom: 30, width: '100%' },
  title: { fontSize: 42, fontWeight: '900', color: '#ffffff', textAlign: 'center', marginBottom: 15, textShadowColor: 'rgba(0, 240, 255, 0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', lineHeight: 24, paddingHorizontal: 10 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 35, paddingHorizontal: 10 },
  statItem: { alignItems: 'center', flex: 1, paddingHorizontal: 5 },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 8, textAlign: 'center', fontWeight: '600' },
  startButton: { width: '100%', borderRadius: 25, overflow: 'hidden', marginBottom: 30, shadowColor: '#00f0ff', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10 },
  buttonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 20 },
  buttonText: { color: '#ffffff', fontSize: 20, fontWeight: '700', textShadowColor: 'rgba(0, 0, 0, 0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  socialContainer: { alignItems: 'center', marginBottom: 25, width: '100%' },
  socialTitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 15, fontWeight: '600' },
  socialRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 15 },
  iconButton: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,240,255,0.3)', shadowColor: '#00f0ff', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5 },
  footerText: { fontSize: 12, color: 'rgba(255,255,255,0.4)', textAlign: 'center', fontWeight: '500' },
  floatingOrb: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(0,240,255,0.15)', shadowColor: '#a020f0', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 0 } },
  orb1: { top: '10%', left: '8%' },
  orb2: { bottom: '20%', right: '10%' },
  orb3: { top: '50%', left: '15%' },
});

export default EntryPage;
