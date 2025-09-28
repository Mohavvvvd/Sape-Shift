import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Star } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';

const { width, height } = Dimensions.get('window');
const SHAPE_SIZE = 80;
const TARGET_SIZE = 120;

type ShapeType = 'circle' | 'square' | 'triangle' | 'star';
type GameMode = 'classic' | 'rush' | 'zen';

type Shape = { 
  type: ShapeType; 
  x: number; 
  y: Animated.Value; 
  id: string;
  rotation?: Animated.Value; 
  scale?: Animated.Value; 
  isBonus?: boolean; 
};

export default function ShapeSync() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [mode, setMode] = useState<GameMode>('classic');
  const [targetShape, setTargetShape] = useState<ShapeType>('circle');
  const [shapes, setShapes] = useState<Shape[]>([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const gameTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gameActiveRef = useRef(gameActive);
  const currentModeRef = useRef(mode);
  const currentTargetRef = useRef(targetShape);
  const currentScoreRef = useRef(score); 
  const currentLevelRef = useRef(level);

  const shapesPool: ShapeType[] = ['circle', 'square', 'triangle', 'star'];

  useEffect(() => { gameActiveRef.current = gameActive; }, [gameActive]);
  useEffect(() => { currentModeRef.current = mode; }, [mode]);
  useEffect(() => { currentTargetRef.current = targetShape; }, [targetShape]);
  useEffect(() => { currentScoreRef.current = score; }, [score]);
  useEffect(() => { currentLevelRef.current = level; }, [level]);

  const updateLevel = (newScore: number) => {
    const newLevel = Math.floor(newScore / 10) + 1;
    if (newLevel > level) {
      setLevel(newLevel);
      Vibration.vibrate(100);
    }
  };

  const startGame = (selectedMode: GameMode) => {
    setMode(selectedMode);
    currentModeRef.current = selectedMode;
    setScore(0); currentScoreRef.current = 0;
    setCombo(0);
    setLevel(1); currentLevelRef.current = 1;
    setLives(selectedMode === 'zen' ? 999 : 3);
    setTimeLeft(selectedMode === 'rush' ? 60 : 30);
    setGameActive(true);
    gameActiveRef.current = true;
    setGameOver(false);
    setShapes([]);
    generateNewTarget();

    if (selectedMode !== 'zen') {
      gameTimer.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { endGame(); return 0; }
          return prev - 1;
        });
      }, 1000);
    }

    spawnShapes(); 
  };

  const generateNewTarget = () => {
    const randomShape = shapesPool[Math.floor(Math.random() * shapesPool.length)];
    setTargetShape(randomShape);
    currentTargetRef.current = randomShape;

    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.3, duration: 150, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
      Animated.timing(pulseAnim, { toValue: 0.9, duration: 150, useNativeDriver: true, easing: Easing.in(Easing.ease) }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const spawnShapes = () => {
    if (!gameActiveRef.current) return;

    const isBonus = Math.random() < 0.1;
    const newShape: Shape = {
      type: shapesPool[Math.floor(Math.random() * shapesPool.length)],
      x: Math.random() * (width - SHAPE_SIZE),
      y: new Animated.Value(-SHAPE_SIZE),
      id: Math.random().toString(),
      rotation: new Animated.Value(0),
      scale: new Animated.Value(1),
      isBonus,
    };

    setShapes(prev => [...prev, newShape]);

    const baseDuration = 5000 - (currentScoreRef.current * 15) - (currentLevelRef.current * 200);
    const fallDuration = Math.max(800, baseDuration);

    if (newShape.rotation) {
      Animated.loop(
        Animated.timing(newShape.rotation, { toValue: 360, duration: fallDuration * 2, useNativeDriver: true })
      ).start();
    }

    // Animate fall
    Animated.timing(newShape.y, {
      toValue: height + SHAPE_SIZE,
      duration: fallDuration,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && gameActiveRef.current) {
        setShapes(prev => {
          const stillPresent = prev.some(s => s.id === newShape.id);
          const remaining = prev.filter(s => s.id !== newShape.id);
          if (stillPresent && newShape.type !== currentTargetRef.current && currentModeRef.current !== 'zen') {
            setCombo(0);
            setLives(prevLives => {
              const newLives = prevLives - 1;
              if (newLives <= 0) { endGame(); }
              Vibration.vibrate(300);
              return newLives;
            });
          }
          return remaining;
        });
      }
    });

    const baseSpawnRate = 1000 - (currentScoreRef.current * 8) - (currentLevelRef.current * 50);
    const spawnRate = Math.max(200, baseSpawnRate);
    spawnTimer.current = setTimeout(spawnShapes, spawnRate);
  };

  const handleShapePress = (shapeType: ShapeType, shapeId: string, shape?: Shape) => {
    if (!gameActiveRef.current) return;
    const currentTarget = currentTargetRef.current;
    const isMatch = shapeType === currentTarget;
    const currentMode = currentModeRef.current;
    const isBonus = shape?.isBonus || false;

    if (shape?.scale) {
      Animated.sequence([
        Animated.timing(shape.scale, { toValue: 1.2, duration: 100, useNativeDriver: true }),
        Animated.timing(shape.scale, { toValue: 0.8, duration: 100, useNativeDriver: true }),
        Animated.timing(shape.scale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
    }

    if (isMatch) {
      const comboBonus = Math.floor(combo / 2);
      const levelBonus = currentLevelRef.current;
      const bonusMultiplier = 1 + (levelBonus * 0.1);
      let points = Math.floor((1 + comboBonus) * bonusMultiplier);
      if (isBonus) { points *= 2; Vibration.vibrate(50); }

      setScore(prev => { const newScore = prev + points; updateLevel(newScore); return newScore; });
      setCombo(prev => prev + 1);
      if (currentMode === 'rush') { setTimeLeft(prev => Math.min(60, prev + 3 + Math.floor(combo / 5))); }
      Vibration.vibrate(combo > 5 ? [0,50,50,50] : 30);
    } else {
      setCombo(0);
      if (currentMode !== 'zen') {
        setLives(prev => { const newLives = prev - 1; if (newLives <= 0) { endGame(); } return newLives; });
      }
      Vibration.vibrate(400);
    }

    setShapes(prev => prev.filter(s => s.id !== shapeId));
    setTimeout(generateNewTarget, 200);
  };

  const endGame = () => {
    if (!gameActiveRef.current) return;
    setGameActive(false);
    gameActiveRef.current = false;
    setGameOver(true);
    if (score > highScore) setHighScore(score);
    if (gameTimer.current) { clearInterval(gameTimer.current); gameTimer.current = null; }
    if (spawnTimer.current) { clearTimeout(spawnTimer.current); spawnTimer.current = null; }
    setShapes([]);
    Vibration.vibrate([0,500,200,500]);
  };

  const resetToMenu = () => {
    setGameActive(false);
    gameActiveRef.current = false;
    setGameOver(false);
    setScore(0); currentScoreRef.current = 0;
    setCombo(0); setLevel(1); currentLevelRef.current = 1;
    setLives(3); setTimeLeft(30); setShapes([]);
    if (gameTimer.current) { clearInterval(gameTimer.current); gameTimer.current = null; }
    if (spawnTimer.current) { clearTimeout(spawnTimer.current); spawnTimer.current = null; }
    pulseAnim.setValue(1);
  };

  const getShapeColor = (shapeType: ShapeType, isBonus?: boolean) => {
    const baseColor = (() => {
      switch (shapeType) {
        case 'circle': return '#00f0ff';
        case 'square': return '#a020f0';
        case 'triangle': return '#ffd166';
        case 'star': return '#ff6b6b';
        default: return '#00f0ff';
      }
    })();
    return isBonus ? '#ffd700' : baseColor;
  };

  const renderShape = (shapeType: ShapeType, size: number, color: string, rotation?: Animated.Value, scale?: Animated.Value, isBonus?: boolean) => {
    const shapeStyle = {
      transform: [
        ...(rotation ? [{ rotate: rotation.interpolate({ inputRange: [0,360], outputRange: ['0deg','360deg'] }) }] : []),
        ...(scale ? [{ scale: scale }] : []),
      ],
    };

    if (shapeType === 'triangle') return (
      <Animated.View style={[shapeStyle, {
        width: 0, height: 0, backgroundColor: 'transparent',
        borderLeftWidth: size/2, borderRightWidth: size/2, borderBottomWidth: size,
        borderLeftColor: 'transparent', borderRightColor: 'transparent',
        borderBottomColor: isBonus ? '#ffd700' : color,
      }]} />
    );
    if (shapeType === 'star') return (
      <Animated.View style={shapeStyle}>
       <Star size={size * 0.8} color={color} />

      </Animated.View>
    );
    return (
      <Animated.View style={[shapeStyle, {
        width: size, height: size, backgroundColor: color,
        borderRadius: shapeType === 'circle' ? size/2 : 8,
        ...(isBonus && { borderWidth: 2, borderColor: '#ffd700' }),
      }]} />
    );
  };

  useEffect(() => {
    return () => {
      if (gameTimer.current) clearInterval(gameTimer.current);
      if (spawnTimer.current) clearTimeout(spawnTimer.current);
    };
  }, []);

  return (
    <LinearGradient colors={['#050010','#0d0128','#050010']} style={styles.container}>
      {/* Header with score, level and lives */}
      <View style={styles.header}>
        <View style={styles.leftHeader}>
          <Text style={styles.scoreText}>Score: {score}</Text>
          <Text style={styles.levelText}>Level: {level}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
            {Array.from({ length: lives }).map((_, i) => <Heart key={i} size={24} color="#ff6b6b" style={{ marginHorizontal: 2 }} />)}
          </View>
          {gameActive && (mode !== 'zen' ? (
  <TouchableOpacity style={styles.endButton} onPress={endGame}>
    <Text style={styles.endButtonText}>End</Text>
  </TouchableOpacity>
) : (
  <TouchableOpacity style={[styles.endButton, { backgroundColor: '#ffd166',position:'absolute'}]} onPress={endGame}>
    <Text style={styles.endButtonText}>Finish Relax</Text>
  </TouchableOpacity>
))}

        </View>
      </View>

      {gameActive && (
        <View style={styles.gameInfo}>
          <View style={styles.targetContainer}>
            <Text style={styles.targetText}>MATCH THIS!</Text>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              {renderShape(targetShape, TARGET_SIZE, getShapeColor(targetShape))}
            </Animated.View>
            <Text style={[styles.comboText, combo > 5 && styles.highComboText]}>Combo: x{combo}</Text>
          </View>
        </View>
      )}

      <View style={styles.gameArea}>
        {shapes.map(shape => (
          <Animated.View key={shape.id} style={[styles.fallingShape, { left: shape.x, transform: [{ translateY: shape.y }] }]}>
            <TouchableOpacity onPress={() => handleShapePress(shape.type, shape.id, shape)} activeOpacity={0.7}>
              {renderShape(shape.type, SHAPE_SIZE, getShapeColor(shape.type, shape.isBonus), shape.rotation, shape.scale, shape.isBonus)}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      {!gameActive && (
        <View style={styles.overlay}>
          <Text style={styles.gameOverText}>{gameOver ? 'GAME OVER' : 'SHAPE MATCHER'}</Text>
          {gameOver && (
            <View>
              <Text style={styles.finalScore}>Final Score: {score}</Text>
              <Text style={styles.finalLevel}>Level Reached: {level}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.startButton} onPress={() => startGame('classic')}>
            <Text style={styles.startText}>Start Classic</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.startButton} onPress={() => startGame('rush')}>
            <Text style={styles.startText}>Start Rush (Time Attack!)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.startButton} onPress={() => startGame('zen')}>
            <Text style={styles.startText}>Start Zen (Endless Relax)</Text>
          </TouchableOpacity>
          {gameOver && (
            <TouchableOpacity style={styles.menuButton} onPress={resetToMenu}>
              <Text style={styles.menuButtonText}>Main Menu</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, alignItems: 'center' },
  leftHeader: { flexDirection: 'column', alignItems: 'flex-start' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  scoreText: { color: '#00f0ff', fontSize: 20, fontWeight: '700' },
  levelText: { color: '#ffd166', fontSize: 16, fontWeight: '600' },
  endButton: { backgroundColor: 'rgba(255, 107, 107, 0.8)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, marginLeft: 10 },
  endButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  gameInfo: { alignItems: 'center', marginVertical: 10 },
  targetContainer: { alignItems: 'center', marginVertical: 10 },
  targetText: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 10 },
  comboText: { color: '#a020f0', fontSize: 16, fontWeight: '700', marginTop: 10 },
  highComboText: { color: '#ffd700', fontSize: 18, fontWeight: '900' },
  gameArea: { flex: 1, position: 'relative' },
  fallingShape: { position: 'absolute' },
  overlay: { position: 'absolute', top: 0, left: 0, width, height, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 20 },
  gameOverText: { color: '#fff', fontSize: 36, fontWeight: '900', marginBottom: 20, textAlign: 'center' },
  finalScore: { color: '#00f0ff', fontSize: 24, fontWeight: '700', textAlign: 'center' },
  finalLevel: { color: '#ffd166', fontSize: 20, fontWeight: '600', textAlign: 'center', marginBottom: 20 },
  startButton: { backgroundColor: '#00f0ff', paddingVertical: 12, paddingHorizontal: 40, borderRadius: 25, marginVertical: 10 },
  startText: { color: '#0d0128', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  menuButton: { backgroundColor: '#a020f0', paddingVertical: 10, paddingHorizontal: 30, borderRadius: 25, marginTop: 15 },
  menuButtonText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
