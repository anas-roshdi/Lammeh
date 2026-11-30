import { SafeAreaView } from 'react-native-safe-area-context';
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from 'react-native';
import {
    ChevronRight,
    Settings,
    EyeOff,
    Lightbulb,
    Vote,
    Target,
    Star,
} from 'lucide-react-native';
import { SCORING } from '../constants/scoring';

// Step data for the "How to Play" guide
const PLAY_STEPS = [
    {
        id: '1',
        icon: <Settings size={24} color="#ff7315" />,
        title: '1. الإعداد واختيار الفئة',
        // Max impostors cap (floor(N/2)) and random mode are described in the scoring section
        description: 'اختر فئة الكلمات التي ستلعبون بها ثم أضف أسماء اللاعبين (3 على الأقل)، وحدد عدد "الضائعين" (أو اختر العدد العشوائي).',
    },
    {
        id: '2',
        icon: <EyeOff size={24} color="#4ecca3" />,
        title: '2. كشف الأدوار بسريّة',
        description: 'مرر الجوال بين اللاعبين. سيظهر لكل لاعب إما "الكلمة السرية" (مثلاً: أسد) أو دور "الضائع" الذي لا يعرف الكلمة.',
    },
    {
        id: '3',
        icon: <Lightbulb size={24} color="#ff7315" />,
        title: '3. وقت التلميحات',
        // Tip about hint quality is in the scoring section below
        description: 'بالترتيب، يقول كل لاعب "كلمة واحدة فقط" تلمّح للكلمة السرية. الهدف إثبات أنك تعرفها دون أن تفضحها للضائع!',
    },
    {
        id: '4',
        icon: <Vote size={24} color="#4ecca3" />,
        title: '4. النقاش والتصويت',
        // Fixed: each player votes for N players equal to the imposter count, not just one
        description: 'بعد انتهاء التلميحات، تناقشوا ثم يصوت كل لاعب سراً على عدد من اللاعبين يساوي عدد الضائعين في الجولة.',
    },
    {
        id: '5',
        icon: <Target size={24} color="#ff7315" />,
        title: '5. فرصة الضائع',
        // Fixed: plural "الضائعون" because there can be more than one imposter
        description: 'بعد كشف نتائج التصويت، يحصل الضائعون على فرصة لتخمين الكلمة السرية الحقيقية لكسب نقاط إضافية!',
    },
];

export default function HowToPlayScreen({ navigation }: any) {
    return (
        <SafeAreaView style={styles.root}>
            <View style={styles.container}>

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.7}
                    >
                        <ChevronRight size={24} color="#f6eefb" />
                    </TouchableOpacity>
                    <Text style={styles.title}>كيف تلعب؟</Text>
                    <View style={styles.spacer} />
                </View>

                {/* Intro Banner */}
                <View style={styles.introContainer}>
                    <Text style={styles.introTitle}>مرحباً بك في لمّح!</Text>
                    <Text style={styles.introText}>
                        اللعبة التي تختبر ذكاءك في التلميح وقدرتك على الخداع. هل أنت "تعرف الكلمة" أم "ضائع"؟
                    </Text>
                </View>

                {/* Steps + Scoring Section */}
                <ScrollView
                    style={styles.scrollArea}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {PLAY_STEPS.map((step) => (
                        <View key={step.id} style={styles.stepCard}>
                            <View style={styles.iconContainer}>
                                {step.icon}
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={styles.stepTitle}>{step.title}</Text>
                                <Text style={styles.stepDescription}>{step.description}</Text>
                            </View>
                        </View>
                    ))}

                    {/* Scoring Section — values come from SCORING constants, never hard-coded */}
                    <View style={styles.scoringCard}>
                        <View style={styles.scoringHeader}>
                            <Star size={24} color="#f7c948" />
                            <Text style={styles.scoringTitle}>نظام النقاط</Text>
                        </View>

                        {/* Normal players */}
                        <Text style={styles.scoringSubtitle}>اللاعب العادي</Text>
                        <Text style={styles.scoringRow}>
                            <Text style={styles.scoringPlus}>+{SCORING.CORRECT_VOTE} </Text>
                            <Text style={styles.scoringText}>عن كل ضائع يختاره بشكل صحيح في التصويت</Text>
                        </Text>

                        {/* Imposter */}
                        <Text style={[styles.scoringSubtitle, styles.scoringSubtitleSecond]}>الضائع</Text>
                        <Text style={styles.scoringRow}>
                            <Text style={styles.scoringPlus}>+{SCORING.IMPOSTER_NO_VOTES} </Text>
                            <Text style={styles.scoringText}>إذا لم يختره أحد في التصويت</Text>
                        </Text>
                        <Text style={styles.scoringRow}>
                            <Text style={styles.scoringPlus}>+{SCORING.IMPOSTER_WORD_GUESS} </Text>
                            <Text style={styles.scoringText}>إذا خمّن الكلمة السرية بشكل صحيح</Text>
                        </Text>
                        <Text style={styles.scoringRow}>
                            <Text style={styles.scoringPlus}>+{SCORING.IMPOSTER_FOUND_IMPOSTER} </Text>
                            <Text style={styles.scoringText}>عن كل ضائع آخر يختاره (الضائعون لا يعرفون بعضهم!)</Text>
                        </Text>

                        {/* Penalty — hidden automatically when value is 0 */}
                        {SCORING.INNOCENT_MOST_VOTED_PENALTY > 0 && (
                            <Text style={styles.scoringRow}>
                                <Text style={styles.scoringMinus}>−{SCORING.INNOCENT_MOST_VOTED_PENALTY} </Text>
                                <Text style={styles.scoringText}>خصم من اللاعع البريء الذي يحصل وحده على أعلى عدد من الأصوات</Text>
                            </Text>
                        )}

                        <View style={styles.scoringDivider} />

                        {/* Rules */}
                        <Text style={styles.scoringRuleText}>
                            🗳️ يختار كل لاعب في التصويت عدداً من اللاعبين يساوي عدد الضائعين في الجولة.
                        </Text>
                        <Text style={styles.scoringRuleText}>
                            👥 عدد الضائعين لا يتجاوز نصف اللاعبين؛ وفي الوضع العشوائي يتغير في كل جولة.
                        </Text>
                        <Text style={styles.scoringRuleText}>
                            📈 النقاط تتراكم بين الجولات حتى تضغط "إنهاء اللعبة".
                        </Text>

                        <View style={styles.scoringDivider} />

                        {/* Tip */}
                        <Text style={styles.scoringTip}>
                            💡 نصيحة: اجعل تلميحك مرتبطاً بالكلمة، فالتلميح البعيد يفسد الجولة على الجميع!
                        </Text>
                    </View>
                </ScrollView>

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
        maxWidth: 650,
        width: '100%',
        alignSelf: 'center',
        backgroundColor: '#2a1b38',
    },
    header: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 32,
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
        fontSize: 22,
        fontWeight: 'bold',
        color: '#f6eefb',
    },
    spacer: {
        width: 40,
    },
    introContainer: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        alignItems: 'center',
    },
    introTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#ff7315',
        marginBottom: 8,
        paddingBottom: 20,
    },
    introText: {
        fontSize: 14,
        color: '#b9a6cc',
        textAlign: 'center',
        lineHeight: 22,
    },
    scrollArea: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 40,
        gap: 16,
    },
    stepCard: {
        flexDirection: 'row-reverse',
        backgroundColor: '#3a2650',
        borderRadius: 20,
        padding: 20,
        alignItems: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(246, 238, 251, 0.05)',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(42, 27, 56, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 16, // Space between icon and text in RTL
    },
    textContainer: {
        flex: 1,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#f6eefb',
        marginBottom: 6,
        textAlign: 'right',
        paddingBottom: 1,
    },
    stepDescription: {
        fontSize: 13,
        color: '#b9a6cc',
        textAlign: 'right',
        lineHeight: 20,
    },

    // --- Scoring Section ---
    scoringCard: {
        backgroundColor: '#3a2650',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(247, 201, 72, 0.15)', // Gold tint to visually distinguish it
    },
    scoringHeader: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },
    scoringTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#f7c948', // Gold to match the star icon
        textAlign: 'right',
    },
    scoringSubtitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#f6eefb',
        textAlign: 'right',
        marginBottom: 6,
        marginTop: 4,
    },
    scoringSubtitleSecond: {
        marginTop: 12,
    },
    scoringRow: {
        textAlign: 'right',
        marginBottom: 4,
        lineHeight: 20,
        flexDirection: 'row-reverse', // Keeps RTL for inline Text children
    },
    scoringPlus: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#4ecca3', // Teal for positive points
    },
    scoringMinus: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#ff4b4b', // Red for penalty
    },
    scoringText: {
        fontSize: 13,
        color: '#b9a6cc',
        lineHeight: 20,
    },
    scoringDivider: {
        height: 1,
        backgroundColor: 'rgba(246, 238, 251, 0.08)',
        marginVertical: 12,
    },
    scoringRuleText: {
        fontSize: 13,
        color: '#b9a6cc',
        textAlign: 'right',
        lineHeight: 22,
        marginBottom: 4,
    },
    scoringTip: {
        fontSize: 13,
        color: '#f7c948',
        textAlign: 'right',
        lineHeight: 22,
        fontStyle: 'italic',
    },
});
