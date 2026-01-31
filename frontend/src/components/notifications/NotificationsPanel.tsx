"use client";

import { useState, useEffect } from "react";
import {
  Box,
  IconButton,
  Badge,
  Popover,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Button,
  Divider,
  Tooltip,
  Chip,
  Skeleton,
} from "@mui/material";
import {
  Notifications,
  MarkEmailRead,
  NotificationsOff,
} from "@mui/icons-material";
import Link from "next/link";
import { motion } from "framer-motion";

import { useNotifications } from "@/hooks/useNotifications";
import { notificationConfig, NotificationType } from "./config";

// Helper to format relative time
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString();
}

export default function NotificationsPanel() {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [isPulsing, setIsPulsing] = useState(false);

  // Use the unified notifications hook with optimistic updates
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
  } = useNotifications({ limit: 20 });

  const open = Boolean(anchorEl);

  // Listen for bell pulse events (triggered when toast flies to bell)
  useEffect(() => {
    const handlePulse = () => {
      setIsPulsing(true);
      setTimeout(() => setIsPulsing(false), 600);
    };

    window.addEventListener("notification-bell-pulse", handlePulse);
    return () => {
      window.removeEventListener("notification-bell-pulse", handlePulse);
    };
  }, []);

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error("Failed to mark all as read", error);
    }
  };

  const handleNotificationClick = async (notification: typeof notifications[0]) => {
    if (!notification.isRead) {
      // Optimistic update - UI changes instantly
      try {
        await markAsRead(notification.id);
      } catch (error) {
        console.error("Failed to mark as read", error);
      }
    }
    // If notification has a link, close the popover
    if (notification.link) {
      handleClose();
    }
  };

  const getNotificationConfig = (type: string) => {
    return notificationConfig[type as NotificationType] || notificationConfig.INFO;
  };

  return (
    <>
      <Tooltip title="Notifications">
        <motion.div
          animate={
            isPulsing
              ? {
                  scale: [1, 1.2, 1],
                  rotate: [0, -10, 10, -10, 0],
                }
              : {}
          }
          transition={{ duration: 0.5 }}
        >
          <IconButton
            onClick={handleOpen}
            sx={{ color: "text.secondary" }}
            data-tour="notifications"
            data-notification-bell
          >
            <Badge badgeContent={unreadCount} color="error">
              <Notifications />
            </Badge>
          </IconButton>
        </motion.div>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: 380,
              maxHeight: 480,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Chip
                label={unreadCount}
                size="small"
                color="error"
                sx={{ height: 20, fontSize: "0.75rem" }}
              />
            )}
          </Box>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<MarkEmailRead fontSize="small" />}
              onClick={handleMarkAllRead}
              sx={{ textTransform: "none" }}
            >
              Mark all read
            </Button>
          )}
        </Box>

        {/* Notifications List */}
        <Box sx={{ flex: 1, overflow: "auto" }}>
          {isLoading ? (
            <Box sx={{ p: 2 }}>
              {[...Array(3)].map((_, i) => (
                <Box key={i} sx={{ display: "flex", gap: 2, mb: 2 }}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="60%" height={20} />
                    <Skeleton variant="text" width="90%" height={16} />
                    <Skeleton variant="text" width="30%" height={14} />
                  </Box>
                </Box>
              ))}
            </Box>
          ) : notifications.length === 0 ? (
            <Box
              sx={{
                p: 4,
                textAlign: "center",
                color: "text.secondary",
              }}
            >
              <NotificationsOff sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
              <Typography variant="body2">No notifications yet</Typography>
            </Box>
          ) : (
            <List disablePadding>
              {notifications.slice(0, 5).map((notification, index) => {
                const config = getNotificationConfig(notification.type);
                const Icon = config.icon;
                const NotificationWrapper = notification.link ? Link : "div";

                return (
                  <Box key={notification.id}>
                    <ListItem
                      component={NotificationWrapper}
                      href={notification.link || "#"}
                      onClick={() => handleNotificationClick(notification)}
                      sx={{
                        px: 2,
                        py: 1.5,
                        cursor: "pointer",
                        bgcolor: notification.isRead
                          ? "transparent"
                          : "action.hover",
                        transition: "background-color 0.15s ease",
                        "&:hover": {
                          bgcolor: "action.selected",
                        },
                        textDecoration: "none",
                        color: "inherit",
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            bgcolor: `${config.color}20`,
                            width: 40,
                            height: 40,
                          }}
                        >
                          <Icon sx={{ color: config.color, fontSize: 20 }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              fontWeight={!notification.isRead ? 600 : 500}
                              sx={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                flex: 1,
                              }}
                            >
                              {notification.title}
                            </Typography>
                            {!notification.isRead && (
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  bgcolor: "error.main",
                                  flexShrink: 0,
                                }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography
                              component="span"
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                lineHeight: 1.4,
                              }}
                            >
                              {notification.message}
                            </Typography>
                            <Typography
                              component="span"
                              variant="caption"
                              color="text.disabled"
                              sx={{ display: "block", mt: 0.5 }}
                            >
                              {formatRelativeTime(notification.createdAt)}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    {index < Math.min(notifications.length, 5) - 1 && (
                      <Divider variant="inset" component="li" />
                    )}
                  </Box>
                );
              })}
            </List>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            p: 1.5,
            borderTop: 1,
            borderColor: "divider",
            textAlign: "center",
          }}
        >
          <Button
            component={Link}
            href="/notifications"
            size="small"
            sx={{ textTransform: "none" }}
            onClick={handleClose}
          >
            View all notifications
          </Button>
        </Box>
      </Popover>
    </>
  );
}
