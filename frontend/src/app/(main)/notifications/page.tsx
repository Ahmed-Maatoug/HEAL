"use client";

import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  Chip,
  Button,
  Tooltip,
  CircularProgress,
  Divider,
} from "@mui/material";
import {
  CheckCircle,
  EmojiEvents,
  School,
  Campaign,
  Payment,
  DoneAll,
  InfoOutlined,
  PersonAdd,
} from "@mui/icons-material";
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from "@/api/notificationsApi";
import { useUser } from "@/contexts/UserContext";

interface NotificationConfig {
  icon: React.ElementType;
  color: string;
  label: string;
}

// Config for icons and colors
const notificationConfig: Record<string, NotificationConfig> = {
  WELCOME: {
    icon: EmojiEvents,
    color: "#f59e0b",
    label: "Welcome",
  },
  ACHIEVEMENT: {
    icon: EmojiEvents,
    color: "#f59e0b",
    label: "Achievement",
  },
  REMINDER: {
    icon: School,
    color: "#3b82f6",
    label: "Study Reminder",
  },
  INFO: {
    icon: Campaign,
    color: "#10b981",
    label: "System Update",
  },
  SUCCESS: {
    icon: Payment,
    color: "#8b5cf6",
    label: "Billing",
  },
  WARNING: {
    icon: InfoOutlined,
    color: "#f97316",
    label: "Warning",
  },
  ERROR: {
    icon: InfoOutlined,
    color: "#ef4444",
    label: "Error",
  },
  USER: {
    icon: PersonAdd,
    color: "#06b6d4",
    label: "User",
  },
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const { userId } = useUser();

  const { data: notifications = [], isLoading } = useGetNotificationsQuery(
    userId || 0,
    { skip: !userId }
  );

  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id).unwrap();
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    try {
      await markAllAsRead(userId).unwrap();
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (isLoading) {
    return (
      <Box sx={{ p: 4, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", py: 4 }}>
      <Box
        sx={{
          mb: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Notifications
          </Typography>
          <Typography variant="body1" color="text.secondary">
            You have {unreadCount} unread notifications
          </Typography>
        </Box>
        <Button
          startIcon={<DoneAll />}
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </Button>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 3, display: "flex", gap: 1 }}>
        <Chip
          label="All"
          onClick={() => setFilter("all")}
          color={filter === "all" ? "primary" : "default"}
          clickable
        />
        <Chip
          label="Unread"
          onClick={() => setFilter("unread")}
          color={filter === "unread" ? "primary" : "default"}
          clickable
        />
      </Box>

      {/* Notifications List */}
      <Paper elevation={0} sx={{ border: 1, borderColor: "divider" }}>
        <List disablePadding>
          {filteredNotifications.length === 0 ? (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <Typography color="text.secondary">
                No notifications found
              </Typography>
            </Box>
          ) : (
            filteredNotifications.map((notification, index) => {
              const config =
                notificationConfig[notification.type] ||
                notificationConfig.INFO;
              const Icon = config.icon;

              return (
                <Box key={notification.id}>
                  <ListItem
                    alignItems="flex-start"
                    sx={{
                      bgcolor: notification.isRead
                        ? "transparent"
                        : "action.hover",
                      transition: "background-color 0.2s",
                    }}
                    secondaryAction={
                      <Box sx={{ display: "flex", gap: 1 }}>
                        {!notification.isRead && (
                          <Tooltip title="Mark as read">
                            <IconButton
                              size="small"
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    }
                  >
                    <ListItemIcon>
                      <Avatar
                        sx={{
                          bgcolor: `${config.color}20`,
                          color: config.color,
                        }}
                      >
                        <Icon fontSize="small" />
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography variant="subtitle2" fontWeight={600}>
                            {notification.title}
                          </Typography>
                          {!notification.isRead && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "primary.main",
                              }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5, mb: 0.5 }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(
                              notification.createdAt
                            ).toLocaleDateString()}{" "}
                            •{" "}
                            {new Date(
                              notification.createdAt
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                  {index < filteredNotifications.length - 1 && (
                    <Divider component="li" />
                  )}
                </Box>
              );
            })
          )}
        </List>
      </Paper>
    </Box>
  );
}
