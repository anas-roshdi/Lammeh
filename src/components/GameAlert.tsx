import React from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    StyleSheet,
} from 'react-native';
import { AlertTriangle } from 'lucide-react-native';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type GameAlertProps = {
    visible: boolean;
    title: string;
    message: string;
    /** Label for the confirm button. Defaults to "حسناً". */
    buttonLabel?: string;
    onClose: () => void;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function GameAlert({
    visible,
    title,
    message,
    buttonLabel = 'حسناً',
    onClose,
}: GameAlertProps) {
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

                            {/* Warning icon inside a soft-red circle */}
                            <View style={styles.iconCircle}>
                                <AlertTriangle size={28} color="#ff4b4b" />
                            </View>

                            {/* Title */}
                            <Text style={styles.title}>{title}</Text>

                            {/* Message */}
                            <Text style={styles.message}>{message}</Text>

                            {/* Confirm button */}
                            <TouchableOpacity
                                style={styles.button}
                                activeOpacity={0.8}
                                onPress={onClose}
                            >
                                <Text style={styles.buttonText}>{buttonLabel}</Text>
                            </TouchableOpacity>

                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

// ---------------------------------------------------------------------------
// Styles — colours and radii match the game design system
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: '7.5%', // card width ≈ 85% of the screen
    },
    card: {
        width: '100%',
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
        backgroundColor: 'rgba(255, 75, 75, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(255, 75, 75, 0.35)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#f6eefb',
        textAlign: 'center',
        marginBottom: 10,
    },
    message: {
        fontSize: 14,
        color: '#b9a6cc',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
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
