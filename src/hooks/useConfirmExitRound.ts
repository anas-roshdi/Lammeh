import { useState, useCallback, useRef, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

/**
 * Hook to protect players from accidentally exiting an active game round.
 * Intercepts Android hardware back button using BackHandler inside useFocusEffect,
 * and provides state + helper handlers to show a custom GameAlert confirmation modal.
 *
 * @param shouldConfirm Whether back navigation should be intercepted. Defaults to true.
 */
export function useConfirmExitRound(shouldConfirm: boolean = true) {
    const navigation = useNavigation<any>();
    const [isExitAlertVisible, setIsExitAlertVisible] = useState(false);
    const shouldConfirmRef = useRef(shouldConfirm);

    useEffect(() => {
        shouldConfirmRef.current = shouldConfirm;
    }, [shouldConfirm]);

    // Intercept Android hardware back button while the screen has focus
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                if (!shouldConfirmRef.current) {
                    return false; // Allow default back navigation
                }
                setIsExitAlertVisible(true);
                return true; // Prevent default Android back navigation
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress
            );

            return () => subscription.remove();
        }, [shouldConfirm])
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
