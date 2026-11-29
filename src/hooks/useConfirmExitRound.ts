import { useState, useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

/**
 * Hook to protect players from accidentally exiting an active game round.
 * Intercepts Android hardware back button using BackHandler inside useFocusEffect,
 * and provides state + helper handlers to show a custom GameAlert confirmation modal.
 */
export function useConfirmExitRound() {
    const navigation = useNavigation<any>();
    const [isExitAlertVisible, setIsExitAlertVisible] = useState(false);

    // Intercept Android hardware back button while the screen has focus
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                setIsExitAlertVisible(true);
                return true; // Prevent default Android back navigation
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress
            );

            return () => subscription.remove();
        }, [])
    );

    const requestExit = useCallback(() => {
        setIsExitAlertVisible(true);
    }, []);

    const cancelExit = useCallback(() => {
        setIsExitAlertVisible(false);
    }, []);

    const confirmExit = useCallback(() => {
        setIsExitAlertVisible(false);
        navigation.goBack();
    }, [navigation]);

    // Pre-configured props for GameAlert to keep screens clean and unified
    const exitAlertProps = {
        visible: isExitAlertVisible,
        title: 'الخروج من الجولة؟',
        message: 'سيتم إنهاء الجولة الحالية والعودة إلى شاشة اللاعبين',
        buttonLabel: 'البقاء',
        onClose: cancelExit,
        secondaryLabel: 'خروج',
        onSecondary: confirmExit,
    };

    return {
        isExitAlertVisible,
        requestExit,
        cancelExit,
        confirmExit,
        exitAlertProps,
    };
}
