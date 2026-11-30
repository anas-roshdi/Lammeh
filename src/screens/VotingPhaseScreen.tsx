import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView
} from 'react-native';
import { ChevronRight, Users, Check } from 'lucide-react-native';

// استدعاء الذاكرة المركزية للعبة
import { useGame } from '../context/GameContext';
import { useConfirmExitRound } from '../hooks/useConfirmExitRound';
import GameAlert from '../components/GameAlert';
import { SCORING } from '../constants/scoring';

export default function VotingPhaseScreen({ navigation }: any) {
    // Intercept back navigation and confirm before exiting the round
    const { requestExit, exitAlertProps } = useConfirmExitRound();

    // Fetch players, imposters, and score updater from central game context
    const { players, imposters, updateScore } = useGame();
    const [voterIndex, setVoterIndex] = useState(0);
    // Votes mapping: voterName -> array of chosen candidate names
    const [votes, setVotes] = useState<Record<string, string[]>>({});
    // Local selection for the current voter when multiple imposters are in play
    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);

    // Guard against empty players array
    const safePlayers = players && players.length > 0 ? players : ["لاعب غير معروف"];
    const totalVoters = safePlayers.length;
    const currentVoterName = safePlayers[voterIndex];

    // Exclude the current voter so players cannot vote for themselves
    const candidates = safePlayers.filter((name) => name !== currentVoterName);

    // Number of required votes: equals actual imposters count, clamped to available candidates
    const N = imposters.length;
    const targetCount = Math.min(N, candidates.length);
    const isMultiVote = targetCount > 1;

    // Toggle candidate selection in multi-vote mode
    const toggleCandidate = (name: string) => {
        setSelectedCandidates((prev) => {
            if (prev.includes(name)) {
                return prev.filter((c) => c !== name);
            }
            if (prev.length < targetCount) {
                return [...prev, name];
            }
            return prev;
        });
    };

    // Shared vote finalization and score calculation logic
    const recordVotesAndProceed = (chosenCandidates: string[]) => {
        const updatedVotes = { ...votes, [currentVoterName]: chosenCandidates };
        setVotes(updatedVotes);
        setSelectedCandidates([]);

        if (voterIndex < totalVoters - 1) {
            setVoterIndex((prev) => prev + 1);
        } else {
            // ==========================================
            // ALL PLAYERS HAVE VOTED - CALCULATE SCORES
            // ==========================================

            // 1. Normal players get +CORRECT_VOTE for each correctly picked imposter
            //    Imposters get +IMPOSTER_FOUND_IMPOSTER for each other imposter picked
            safePlayers.forEach((player) => {
                const voterChoices = updatedVotes[player] || [];
                const isImposter = imposters.includes(player);

                voterChoices.forEach((chosen) => {
                    if (imposters.includes(chosen)) {
                        if (!isImposter) {
                            updateScore(player, SCORING.CORRECT_VOTE);
                        } else if (chosen !== player) {
                            updateScore(player, SCORING.IMPOSTER_FOUND_IMPOSTER);
                        }
                    }
                });
            });

            // 2. Imposters who received ZERO votes across all players get +IMPOSTER_NO_VOTES
            imposters.forEach((imposter) => {
                let votesReceived = 0;
                Object.values(updatedVotes).forEach((voterChoices) => {
                    if (voterChoices.includes(imposter)) {
                        votesReceived += 1;
                    }
                });
                if (votesReceived === 0) {
                    updateScore(imposter, SCORING.IMPOSTER_NO_VOTES);
                }
            });

            // 3. Penalty for innocent player who is the single most-voted player
            if (SCORING.INNOCENT_MOST_VOTED_PENALTY > 0) {
                const voteCounts: Record<string, number> = {};
                safePlayers.forEach((p) => {
                    voteCounts[p] = 0;
                });

                Object.values(updatedVotes).forEach((voterChoices) => {
                    voterChoices.forEach((candidate) => {
                        if (voteCounts[candidate] !== undefined) {
                            voteCounts[candidate] += 1;
                        }
                    });
                });

                let maxVotes = 0;
                Object.values(voteCounts).forEach((count) => {
                    if (count > maxVotes) {
                        maxVotes = count;
                    }
                });

                // Apply penalty only if maxVotes > 0 and there is a single player with maxVotes (no tie)
                if (maxVotes > 0) {
                    const topVotedPlayers = Object.keys(voteCounts).filter(
                        (p) => voteCounts[p] === maxVotes
                    );

                    if (topVotedPlayers.length === 1) {
                        const mostVoted = topVotedPlayers[0];
                        // Only deduct if the most-voted player is innocent
                        if (!imposters.includes(mostVoted)) {
                            updateScore(mostVoted, -SCORING.INNOCENT_MOST_VOTED_PENALTY);
                        }
                    }
                }
            }

            // Proceed to reveal screen
            navigation.replace('ImposterReveal');
        }
    };

    const handleSingleVote = (candidateName: string) => {
        recordVotesAndProceed([candidateName]);
    };

    const handleConfirmMultiVote = () => {
        if (selectedCandidates.length === targetCount) {
            recordVotesAndProceed(selectedCandidates);
        }
    };

    const canConfirm = selectedCandidates.length === targetCount;
    const subtitleText = isMultiVote
        ? `اختر ${targetCount} من اللاعبين (${selectedCandidates.length}/${targetCount})`
        : "من تظن أنه الضائع؟";

    return (
        <SafeAreaView style={styles.root}>
            <View style={styles.container}>

                {/* Header - زر الرجوع في اليمين */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={requestExit}
                        activeOpacity={0.7}
                    >
                        <ChevronRight size={24} color="#f6eefb" />
                    </TouchableOpacity>
                    <Text style={styles.title}>وقت التصويت</Text>
                    <View style={styles.spacer} />
                </View>

                {/* مؤشر تقدم المصوتين */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressPill}>
                        <Users size={16} color="#4ecca3" />
                        <Text style={styles.progressPillText}>
                            تصويت اللاعب {voterIndex + 1} من {totalVoters}
                        </Text>
                    </View>
                </View>

                {/* قسم الناخب الحالي */}
                <View style={styles.voterSection}>
                    <Text style={styles.voterLabel}>دورك يا:</Text>
                    <Text style={styles.voterName}>{currentVoterName}</Text>
                    <Text style={[
                        styles.voterSubtitle,
                        isMultiVote && canConfirm && styles.voterSubtitleCompleted
                    ]}>
                        {subtitleText}
                    </Text>
                </View>

                {/* قائمة المرشحين (بشكل عمودي) */}
                <ScrollView
                    style={styles.candidatesScroll}
                    contentContainerStyle={styles.candidatesContainer}
                    showsVerticalScrollIndicator={false}
                >
                    {candidates.map((name) => {
                        const isSelected = selectedCandidates.includes(name);
                        return (
                            <TouchableOpacity
                                key={name}
                                activeOpacity={0.7}
                                style={[
                                    styles.candidateCard,
                                    isMultiVote && isSelected && styles.candidateCardSelected,
                                ]}
                                onPress={() => {
                                    if (isMultiVote) {
                                        toggleCandidate(name);
                                    } else {
                                        handleSingleVote(name);
                                    }
                                }}
                            >
                                {isMultiVote && (
                                    <View style={styles.checkboxContainer} pointerEvents="none">
                                        <View style={[
                                            styles.checkbox,
                                            isSelected && styles.checkboxSelected
                                        ]}>
                                            {isSelected && (
                                                <Check size={16} color="#16362b" strokeWidth={3} />
                                            )}
                                        </View>
                                    </View>
                                )}
                                <Text style={[
                                    styles.candidateName,
                                    isMultiVote && isSelected && styles.candidateNameSelected,
                                ]}>
                                    {name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* زر تأكيد الاختيار المتعدد في الأسفل */}
                {isMultiVote && (
                    <View style={styles.footer}>
                        <TouchableOpacity
                            disabled={!canConfirm}
                            activeOpacity={0.8}
                            style={[
                                styles.confirmButton,
                                !canConfirm && styles.confirmButtonDisabled
                            ]}
                            onPress={handleConfirmMultiVote}
                        >
                            <Text style={[
                                styles.confirmButtonText,
                                !canConfirm && styles.confirmButtonTextDisabled
                            ]}>
                                {canConfirm
                                    ? `تأكيد التصويت (${selectedCandidates.length}/${targetCount})`
                                    : `اختر ${targetCount - selectedCandidates.length} إضافي`}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

            </View>

            {/* Confirmation alert when attempting to exit the round */}
            <GameAlert {...exitAlertProps} />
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
        maxWidth: 650,
        width: '100%',
        alignSelf: 'center',
        backgroundColor: '#2a1b38',
    },
    header: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 45,
        paddingHorizontal: 24,
        paddingBottom: 16,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#3a2650',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#f6eefb',
    },
    spacer: {
        width: 40,
    },
    progressContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    progressPill: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        backgroundColor: '#472e63',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 8,
    },
    progressPillText: {
        color: '#b9a6cc',
        fontSize: 14,
        fontWeight: 'bold',
    },
    voterSection: {
        alignItems: 'center',
        marginTop: 32,
        marginBottom: 24,
        paddingHorizontal: 24,
    },
    voterLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#b9a6cc',
        marginBottom: 8,
    },
    voterName: {
        fontSize: 44,
        fontWeight: '900',
        color: '#ff7315',
        marginBottom: 12,
        textAlign: 'center',
    },
    voterSubtitle: {
        fontSize: 16,
        color: '#f6eefb',
        fontWeight: '500',
        textAlign: 'center',
    },
    voterSubtitleCompleted: {
        color: '#4ecca3',
    },
    candidatesScroll: {
        flex: 1,
    },
    candidatesContainer: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 12,
    },
    candidateCard: {
        backgroundColor: '#3a2650',
        borderRadius: 16,
        paddingVertical: 18,
        paddingHorizontal: 54,
        borderWidth: 1.5,
        borderColor: 'rgba(246, 238, 251, 0.05)',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    candidateCardSelected: {
        borderColor: '#4ecca3',
        backgroundColor: 'rgba(78, 204, 163, 0.12)',
    },
    checkboxContainer: {
        position: 'absolute',
        right: 18,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkbox: {
        width: 26,
        height: 26,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#4a3563',
        backgroundColor: '#2a1b38',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxSelected: {
        borderColor: '#4ecca3',
        backgroundColor: '#4ecca3',
    },
    candidateName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#f6eefb',
        textAlign: 'center',
    },
    candidateNameSelected: {
        color: '#4ecca3',
    },
    footer: {
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 24,
        backgroundColor: 'rgba(42, 27, 56, 0.95)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(246, 238, 251, 0.08)',
    },
    confirmButton: {
        backgroundColor: '#ff7315',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        shadowColor: '#ff7315',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    confirmButtonDisabled: {
        backgroundColor: '#3a2650',
        elevation: 0,
        shadowOpacity: 0,
    },
    confirmButtonText: {
        color: '#2a1b38',
        fontSize: 18,
        fontWeight: 'bold',
    },
    confirmButtonTextDisabled: {
        color: '#b9a6cc',
    },
});
