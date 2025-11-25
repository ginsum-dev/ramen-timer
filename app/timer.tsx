import * as Notifications from "expo-notifications";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  AppState,
  AppStateStatus,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS, COLORS_GRAY, SPACING } from "../constants/theme";
import {
  requestNotificationPermissions,
  sendRamenCompleteNotification,
} from "../utils/notificationService";
import { formatTime } from "../utils/timeFormatter";

export default function TimerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const ramen = JSON.parse(params.ramen as string);

  // 1. 라면 리스트에서 받은 시간으로 초기화
  const [timeLeft, setTimeLeft] = useState(ramen.time);
  const [isRunning, setIsRunning] = useState(false);

  // Refs for background handling
  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const appStateRef = useRef(AppState.currentState);
  const isRunningRef = useRef(false);
  const notificationSentRef = useRef(false);
  const hasCompletedRef = useRef(false);

  // isRunning ref 동기화
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  // 알림 권한 요청 및 리스너 설정
  useEffect(() => {
    requestNotificationPermissions();

    // 예약된 알림이 실행되었는지 추적
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        // 예약된 알림이 실행되었음을 표시
        if (
          notification.request.trigger &&
          "seconds" in notification.request.trigger
        ) {
          notificationSentRef.current = true;
        }
      }
    );

    // 알림을 눌러서 앱에 들어왔을 때 감지
    const notificationResponseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        // 알림을 눌렀다는 것은 이미 알림이 실행되었다는 의미
        notificationSentRef.current = true;
      });

    // 앱 상태 변화 감지 (백그라운드/포그라운드 전환)
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // 5. 다른 앱에서 돌아왔을 때 시간 동기화
        if (isRunningRef.current && endTimeRef.current) {
          const now = Date.now();
          const remaining = Math.max(
            0,
            Math.ceil((endTimeRef.current - now) / 1000)
          );
          setTimeLeft(remaining);

          // 타이머가 끝났다면 완료 처리
          if (remaining === 0 && !hasCompletedRef.current) {
            // 타이머가 끝났고, 알림을 눌러서 들어왔을 가능성이 있으므로
            // 알림이 이미 실행되었을 가능성이 높음
            if (!notificationSentRef.current) {
              // 알림이 아직 실행되지 않았다면 실행된 것으로 간주
              // (백그라운드에서 예약된 알림이 실행되었을 가능성이 높음)
              notificationSentRef.current = true;
            }
            handleTimerComplete();
          } else if (remaining > 0 && isRunningRef.current) {
            // 타이머가 아직 실행 중이면 interval 재시작
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
            startInterval();
          }
        }
      }
      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      subscription.remove();
      notificationListener.remove();
      notificationResponseListener.remove(); // 알림 응답 리스너 제거
      Notifications.cancelAllScheduledNotificationsAsync();
    };
  }, []);

  // 2. 타이머 작동 로직
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      startInterval();
    } else if (timeLeft === 0 && isRunning && !hasCompletedRef.current) {
      handleTimerComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const startInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev: number) => {
        const newTime = prev - 1;
        if (newTime <= 0) {
          return 0;
        }
        return newTime;
      });
    }, 1000);
  };

  // 3. 타이머 완료 처리
  const handleTimerComplete = async () => {
    if (hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;
    setIsRunning(false);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // 예약된 알림 취소
    await Notifications.cancelAllScheduledNotificationsAsync();

    // 6. 알림 중복 방지: 예약된 알림이 이미 실행되지 않았다면 즉시 알림 전송
    if (!notificationSentRef.current) {
      notificationSentRef.current = true;
      await sendRamenCompleteNotification(ramen.name);
    }

    // 4. 끝나고 난 후 페이지에 머무르기 (router.back() 제거)
    // Alert.alert(
    //   "라면 완성! 🍜",
    //   `${ramen.name}이 다 익었어요!\n맛있게 드세요~`,
    //   [{ text: "확인" }]
    // );

    endTimeRef.current = null;
  };

  // 2. 시작/일시정지 토글
  const toggleTimer = async () => {
    if (!isRunning) {
      // 타이머 시작
      const now = Date.now();
      endTimeRef.current = now + timeLeft * 1000;

      // 5. 백그라운드 알림 예약 (다른 앱에 있어도 작동)
      await scheduleBackgroundNotification(timeLeft);

      setIsRunning(true);
      notificationSentRef.current = false; // 새 타이머 시작 시 리셋
    } else {
      // 타이머 일시정지
      setIsRunning(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      endTimeRef.current = null;

      // 예약된 알림 취소
      await Notifications.cancelAllScheduledNotificationsAsync();
    }
  };

  // 5. 백그라운드 알림 예약
  const scheduleBackgroundNotification = async (seconds: number) => {
    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "라면 완성! 🍜",
        body: `${ramen.name}이 다 익었어요! 맛있게 드세요~`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        vibrate: [0, 250, 250, 250],
      },
      trigger: {
        seconds: seconds,
        repeats: false,
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      },
    });
  };

  const resetTimer = async () => {
    setIsRunning(false);
    hasCompletedRef.current = false;
    notificationSentRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setTimeLeft(ramen.time);
    endTimeRef.current = null;

    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  const handleCancel = async () => {
    // 타이머 중지
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // 예약된 알림 취소
    await Notifications.cancelAllScheduledNotificationsAsync();

    // 라면 리스트 페이지로 돌아가기
    router.back();
  };

  const progress = ((ramen.time - timeLeft) / ramen.time) * 100;

  return (
    <View style={styles.container}>
      <Text style={styles.ramenName}>{ramen.name}</Text>

      <View style={[styles.timerCircle, isRunning && styles.timerCircleActive]}>
        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
        <Text style={styles.timerSubtext}>
          {isRunning ? "조리 중... 🔥" : "대기 중"}
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={toggleTimer}
          disabled={timeLeft === 0}
        >
          <Text style={styles.buttonText}>
            {isRunning ? "⏸ 일시정지" : "▶ 시작"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={resetTimer}
          disabled={isRunning}
        >
          <Text
            style={[styles.buttonText, isRunning && styles.buttonTextDisabled]}
          >
            초기화
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={handleCancel}
        >
          <Text style={styles.buttonText}>✕ 취소</Text>
        </TouchableOpacity>
      </View>
      {isRunning && (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            ℹ️ 다른 앱을 사용해도 타이머가 계속 돌아가요!
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: 120,
  },
  ramenName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: COLORS.text,
  },
  timerCircle: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: COLORS_GRAY[100],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timerCircleActive: {
    borderColor: COLORS.primary,
    backgroundColor: "#eef2ff",
    color: COLORS.primary,
  },
  timerText: {
    fontSize: 64,
    fontWeight: "bold",
    color: COLORS.text,
  },
  timerSubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 8,
  },
  progressBar: {
    width: "100%",
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    marginBottom: 20,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
  },
  infoBox: {
    backgroundColor: "#e3f2fd",
    padding: SPACING.md,
    borderRadius: 8,
    marginTop: 20,
    width: "100%",
  },
  infoText: {
    color: "#1976d2",
    textAlign: "center",
    fontSize: 14,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: COLORS.secondary,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  buttonTextDisabled: {
    opacity: 0.5,
  },
  cancelButton: {
    backgroundColor: COLORS_GRAY[400],
  },
});
