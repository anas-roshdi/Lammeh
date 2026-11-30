import React from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    ScrollView,
    StyleSheet,
} from 'react-native';
import { Sparkles } from 'lucide-react-native';

interface WhatsNewModalProps {
    visible: boolean;
    title: string;
    items: string[];
    onClose: () => void;
}

export default function WhatsNewModal({
    visible,
    title,
    items,
    onClose,
}: WhatsNewModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            // Handles the Android hardware back button
            onRequestClose={onClose}
        >
            {/* Semi-transparent backdrop — tap to dismiss */}
            <TouchableWithoutFeedback onPress={onClose} accessibilityLabel="إغلاق التنبيه">
                <View style={styles.backdrop}>
                    {/* Stop touch propagation so tapping the card doesn't dismiss */}
                    <TouchableWithoutFeedback>
                        <View style={styles.card}>
                            {/* Sparkles icon inside a soft teal circle */}
                            <View style={styles.iconCircle}>
                                <Sparkles size={28} color="#4ecca3" />
                            </View>

                            {/* Title */}
                            <Text style={styles.title}>{title}</Text>

                            {/* Scrollable list of items for accessibility with large system fonts */}
                            <ScrollView
                                style={styles.scrollArea}
                                contentContainerStyle={styles.scrollContent}
                                showsVerticalScrollIndicator={false}
                                bounces={false}
                            >
                                {items.map((item, index) => (
                                    <View key={index} style={styles.itemRow}>
                                        <View style={styles.bulletDot} />
                                        <Text style={styles.itemText}>{item}</Text>
                                    </View>
                                ))}
                            </ScrollView>

                            {/* Primary Confirm Button */}
                            <TouchableOpacity
                                style={styles.button}
                                activeOpacity={0.8}
                                onPress={onClose}
                            >
                                <Text style={styles.buttonText}>حسناً</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: '7.5%',
    },
    card: {
        width: '100%',
        maxHeight: '80%',
        backgroundColor: '#3a2650',
        borderRadius: 24,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 24,
        alignItems: 'center',
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: 'rgba(78, 204, 163, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(78, 204, 163, 0.35)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#f6eefb',
        textAlign: 'center',
        marginBottom: 16,
    },
    scrollArea: {
        width: '100%',
        maxHeight: 280,
        marginBottom: 24,
    },
    scrollContent: {
        gap: 12,
    },
    itemRow: {
        flexDirection: 'row-reverse',
        alignItems: 'flex-start',
        gap: 10,
    },
    bulletDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#4ecca3',
        marginTop: 8,
    },
    itemText: {
        flex: 1,
        fontSize: 14,
        color: '#b9a6cc',
        textAlign: 'right',
        lineHeight: 22,
    },
    button: {
        width: '100%',
        backgroundColor: '#ff7315',
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        shadowColor: '#ff7315',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    buttonText: {
        color: '#2a1b38',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
