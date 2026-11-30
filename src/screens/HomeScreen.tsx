import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Play, HelpCircle, Settings, Users, Plus } from 'lucide-react-native';
import { GameTitle } from '../components/GameTitle';
import SettingsModal from '../components/SettingsModal';
import GameAlert from '../components/GameAlert';
import { useGame } from '../context/GameContext';
import { loadGame, SavedGame } from '../services/GameStorage';

export default function HomeScreen({ navigation }: any) {
  const { resetGame, restoreGame } = useGame();

  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [savedGame, setSavedGame] = useState<SavedGame | null>(null);
  const [isStorageChecked, setIsStorageChecked] = useState(false);
  const [isNewGameAlertVisible, setIsNewGameAlertVisible] = useState(false);

  // Reload saved game on mount and whenever HomeScreen comes into focus
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      loadGame().then((data) => {
        if (isMounted) {
          setSavedGame(data);
          setIsStorageChecked(true);
        }
      });
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const hasSavedGame = isStorageChecked && savedGame !== null;

  const handleContinueGame = () => {
    if (savedGame) {
      restoreGame(savedGame);
      navigation.navigate('CategorySelection');
    }
  };

  const handleNewGamePress = () => {
    if (!isStorageChecked) return;
    if (hasSavedGame) {
      setIsNewGameAlertVisible(true);
    } else {
      resetGame();
      navigation.navigate('CategorySelection');
    }
  };

  const handleConfirmNewGame = () => {
    setIsNewGameAlertVisible(false);
    resetGame();
    setSavedGame(null);
    navigation.navigate('CategorySelection');
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#2a1b38" />

        {/* Top Bar Navigation */}
        <View style={styles.header}>
          {/* Players Count Badge */}
          <View style={styles.playersBadge}>
            <Users size={16} color="#4ecca3" />
            <Text style={styles.playersText}>٣-١٢ لاعب</Text>
          </View>

          {/* Settings Button */}
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => setIsSettingsVisible(true)}
          >
            <Settings size={20} color="#b9a6cc" />
          </TouchableOpacity>
        </View>

        {/* Scrollable Content Area to accommodate all screen heights and larger font scales */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            <GameTitle />

            {/* Action Buttons */}
            <View style={styles.buttonsContainer}>
              {hasSavedGame ? (
                <>
                  {/* Primary Continue Button */}
                  <View style={styles.continueButtonWrapper}>
                    <TouchableOpacity
                      style={styles.primaryButton}
                      onPress={handleContinueGame}
                      activeOpacity={0.8}
                    >
                      <Play size={24} fill="#2a1b38" color="#2a1b38" />
                      <Text style={styles.primaryButtonText}>متابعة اللعب</Text>
                    </TouchableOpacity>
                    <Text style={styles.savedGameSubtext}>
                      {`${savedGame.players.length} لاعبين • ${savedGame.roundsCompleted} جولة مكتملة`}
                    </Text>
                  </View>

                  {/* Secondary Start New Game Button */}
                  <TouchableOpacity
                    style={styles.newGameButton}
                    onPress={handleNewGamePress}
                    activeOpacity={0.7}
                  >
                    <Plus size={20} color="#f6eefb" />
                    <Text style={styles.newGameButtonText}>بدء لعبة جديدة</Text>
                  </TouchableOpacity>

                  {/* How to Play Button */}
                  <TouchableOpacity
                    onPress={() => navigation.navigate('HowToPlay')}
                    style={styles.secondaryButton}
                    activeOpacity={0.7}
                  >
                    <HelpCircle size={20} color="#4ecca3" />
                    <Text style={styles.secondaryButtonText}>كيف تلعب</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  {/* Default Start Button (no saved game, or before storage check finishes) */}
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={handleNewGamePress}
                    activeOpacity={0.8}
                  >
                    <Play size={24} fill="#2a1b38" color="#2a1b38" />
                    <Text style={styles.primaryButtonText}>ابدأ اللعب</Text>
                  </TouchableOpacity>

                  {/* How to Play Button */}
                  <TouchableOpacity
                    onPress={() => navigation.navigate('HowToPlay')}
                    style={styles.secondaryButton}
                    activeOpacity={0.7}
                  >
                    <HelpCircle size={20} color="#4ecca3" />
                    <Text style={styles.secondaryButtonText}>كيف تلعب</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Footer Version Info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>الإصدار ١.١ — العب مع أصدقائك</Text>
          <Text style={styles.footerText}>Created by Anoosyhero</Text>
        </View>

        {/* Settings Modal */}
        <SettingsModal
          visible={isSettingsVisible}
          onClose={() => setIsSettingsVisible(false)}
        />

        {/* Confirmation Alert when starting a new game over a saved game */}
        <GameAlert
          visible={isNewGameAlertVisible}
          title="بدء لعبة جديدة؟"
          message="سيتم حذف النقاط واللعبة المحفوظة"
          buttonLabel="إلغاء"
          onClose={() => setIsNewGameAlertVisible(false)}
          secondaryLabel="بدء جديدة"
          onSecondary={handleConfirmNewGame}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#2a1b38',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
    backgroundColor: '#2a1b38',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
    zIndex: 10,
  },
  playersBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(58, 38, 80, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4a3363',
  },
  playersText: {
    color: '#b9a6cc',
    fontSize: 12,
    fontWeight: 'bold',
  },
  settingsButton: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(58, 38, 80, 0.6)',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4a3363',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 40,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 400,
    gap: 16,
    marginTop: 10,
  },
  continueButtonWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  savedGameSubtext: {
    color: '#b9a6cc',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  primaryButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff7315', // Vibrant Orange
    paddingVertical: 20,
    borderRadius: 16,
    gap: 12,
    elevation: 8,
    shadowColor: '#ff7315',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  primaryButtonText: {
    color: '#2a1b38',
    fontSize: 24,
    fontWeight: 'bold',
  },
  newGameButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3a2650',
    borderWidth: 1.5,
    borderColor: '#4a3363',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 12,
  },
  newGameButtonText: {
    color: '#f6eefb',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(78, 204, 163, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(78, 204, 163, 0.6)',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 12,
  },
  secondaryButtonText: {
    color: '#4ecca3', // Mint Green
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    paddingBottom: 24,
    alignItems: 'center',
  },
  footerText: {
    color: '#b9a6cc',
    fontSize: 12,
    fontWeight: '500',
    paddingBottom: 5,
  },
});
