import * as Notifications from "expo-notifications";

// 알림 핸들러 설정
Notifications.setNotificationHandler({
  handleNotification:
    async (): Promise<Notifications.NotificationBehavior> => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
});

// 권한 요청
export const requestNotificationPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
};

// 알림 보내기
export const sendNotification = async (title: string, body: string) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: null, // 즉시 알림
  });
};

// 라면 완료 알림
export const sendRamenCompleteNotification = async (ramenName: string) => {
  await sendNotification(
    "라면 완성! 🍜",
    `${ramenName}이 다 익었어요! 맛있게 드세요~`
  );
};
