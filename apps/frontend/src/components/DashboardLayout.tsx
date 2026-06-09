'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useMediaQuery,
  useTheme as useMuiTheme,
  Tooltip,
  Badge,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft,
  ChevronRight,
  Dashboard as DashboardIcon,
  DirectionsCar,
  Shield,
  People,
  Settings as SettingsIcon,
  Notifications,
  ExitToApp,
  Person,
  Autorenew,
  Assessment,
} from '@mui/icons-material';
import NextLink from 'next/link';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const muiTheme = useMuiTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  // Sidebar expand/collapse state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Mobile drawer open state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Profile menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(anchorEl);

  const [user, setUser] = useState<any>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
  const isNotifOpen = Boolean(notifAnchorEl);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const res = await fetch('http://localhost:3001/api/v1/dashboard/notifications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:3001/api/v1/dashboard/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleNotifOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotifAnchorEl(event.currentTarget);
  };

  const handleNotifClose = () => {
    setNotifAnchorEl(null);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSignOut = async () => {
    handleMenuClose();
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        await fetch('http://localhost:3001/api/v1/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.error('Failed to log out from server:', err);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Motor Management', icon: <DirectionsCar />, path: '/vehicles' },
    { text: 'Renewal Management', icon: <Autorenew />, path: '/renewals' },
    { text: 'Report Center', icon: <Assessment />, path: '/reports' },
    { text: 'Insurance Management', icon: <Shield />, path: '/policies' },
    { text: 'User Management', icon: <People />, path: '/users' },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
  ];

  const sidebarWidth = sidebarOpen ? 280 : 72;

  const sidebarContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F172A',
        color: '#FFFFFF',
      }}
    >
      {/* Sidebar Header/Logo */}
      <Box
        sx={{
          height: 72,
          display: 'flex',
          alignItems: 'center',
          px: sidebarOpen ? 3 : 2,
          gap: 1.5,
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <DirectionsCar sx={{ fontSize: 28, color: '#3B82F6' }} />
        {sidebarOpen && (
          <Typography
            variant="h6"
            noWrap
            sx={{
              fontWeight: 700,
              letterSpacing: '-0.025em',
              fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
              background: 'linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Auto Adviser
          </Typography>
        )}
      </Box>

      {/* Navigation List */}
      <List sx={{ px: 1.5, py: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
              <Tooltip title={!sidebarOpen ? item.text : ''} placement="right">
                <ListItemButton
                  component={NextLink}
                  href={item.path}
                  sx={{
                    minHeight: 48,
                    justifyContent: sidebarOpen ? 'initial' : 'center',
                    px: 2.5,
                    borderRadius: '8px',
                    position: 'relative',
                    color: isActive ? '#FFFFFF' : '#94A3B8',
                    backgroundColor: isActive ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      color: '#FFFFFF',
                      '& .MuiListItemIcon-root': {
                        color: '#FFFFFF',
                      },
                    },
                    // Active Left Indicator Bar
                    ...(isActive && {
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: '15%',
                        height: '70%',
                        width: '4px',
                        backgroundColor: '#3B82F6',
                        borderRadius: '0 4px 4px 0',
                      },
                    }),
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: sidebarOpen ? 2 : 'auto',
                      justifyContent: 'center',
                      color: isActive ? '#3B82F6' : '#94A3B8',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {sidebarOpen && (
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontSize: '14px',
                        fontWeight: isActive ? 600 : 500,
                        fontFamily: '"Inter", sans-serif',
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* Sidebar Collapse Toggle Button */}
      {!isMobile && (
        <Box
          sx={{
            p: 1.5,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: sidebarOpen ? 'flex-end' : 'center',
          }}
        >
          <IconButton
            onClick={() => setSidebarOpen(!sidebarOpen)}
            sx={{
              color: '#94A3B8',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: '#FFFFFF',
              },
            }}
          >
            {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
          </IconButton>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Topbar/Header */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: isMobile ? '100%' : `calc(100% - ${sidebarWidth}px)`,
          ml: isMobile ? 0 : `${sidebarWidth}px`,
          height: 72,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          transition: muiTheme.transitions.create(['width', 'margin'], {
            easing: muiTheme.transitions.easing.sharp,
            duration: muiTheme.transitions.duration.enteringScreen,
          }),
        }}
      >
        <Toolbar sx={{ height: 72, display: 'flex', justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          {/* Header Left: Burger / Expand & Page Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {isMobile && (
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={() => setMobileOpen(true)}
                sx={{ color: '#475569' }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: '#0F172A',
                fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
              }}
            >
              {title || 'Dashboard'}
            </Typography>
          </Box>

          {/* Header Right: Actions & Profile */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton onClick={handleNotifOpen} sx={{ color: '#64748B' }}>
              <Badge badgeContent={notifications.length} color="error">
                <Notifications />
              </Badge>
            </IconButton>

            <Divider orientation="vertical" variant="middle" flexItem sx={{ my: 2 }} />

            {/* Profile Avatar trigger */}
            <Box
              onClick={handleProfileMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                p: 0.5,
                borderRadius: '8px',
                '&:hover': {
                  backgroundColor: '#F1F5F9',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  backgroundColor: '#2563EB',
                  fontSize: '15px',
                  fontWeight: 600,
                }}
              >
                {user ? user.firstName.charAt(0) : 'U'}
              </Avatar>
              {!isMobile && user && (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A', lineHeight: 1.2 }}>
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    {user.role}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawers (Mobile vs Desktop) */}
      <Box
        component="nav"
        sx={{
          width: isMobile ? 0 : sidebarWidth,
          flexShrink: 0,
          transition: muiTheme.transitions.create('width', {
            easing: muiTheme.transitions.easing.sharp,
            duration: muiTheme.transitions.duration.enteringScreen,
          }),
        }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: 280,
                backgroundColor: '#0F172A',
                border: 'none',
              },
            }}
          >
            {sidebarContent}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            sx={{
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: sidebarWidth,
                transition: muiTheme.transitions.create('width', {
                  easing: muiTheme.transitions.easing.sharp,
                  duration: muiTheme.transitions.duration.enteringScreen,
                }),
                overflowX: 'hidden',
                backgroundColor: '#0F172A',
                borderRight: '1px solid rgba(255, 255, 255, 0.08)',
              },
            }}
            open={sidebarOpen}
          >
            {sidebarContent}
          </Drawer>
        )}
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: '72px', // space for AppBar
          minHeight: '100vh',
          backgroundColor: '#F8FAFC',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 1600,
            p: { xs: 2, sm: 3, md: 4 }, // 16px, 24px, 32px content paddings
          }}
        >
          {children}
        </Box>
      </Box>

      {/* Profile Menu Dropdown */}
      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
            mt: 1.5,
            minWidth: 180,
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            '& .MuiMenuItem-root': {
              fontSize: '14px',
              py: 1.2,
            },
          },
        }}
      >
        <MenuItem disabled>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
              {user ? `${user.firstName} ${user.lastName}` : 'User Profile'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              {user ? user.email : ''}
            </Typography>
          </Box>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleSignOut} sx={{ color: '#DC2626' }}>
          <ListItemIcon sx={{ minWidth: '32px', color: '#DC2626' }}>
            <ExitToApp fontSize="small" />
          </ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      {/* Notifications Dropdown Menu */}
      <Menu
        anchorEl={notifAnchorEl}
        open={isNotifOpen}
        onClose={handleNotifClose}
        onClick={handleNotifClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
            mt: 1.5,
            width: 320,
            maxHeight: 400,
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            '& .MuiMenuItem-root': {
              fontSize: '13px',
              py: 1.5,
              whiteSpace: 'normal',
            },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>
            System Alerts
          </Typography>
          {notifications.length > 0 && (
            <Chip label={`${notifications.length} new`} size="small" color="error" sx={{ fontWeight: 700, height: 20 }} />
          )}
        </Box>
        <Divider />
        {notifications.length === 0 ? (
          <MenuItem disabled sx={{ py: 3, justifyContent: 'center' }}>
            <Typography variant="body2" sx={{ color: '#64748B' }}>
              No new alerts
            </Typography>
          </MenuItem>
        ) : (
          notifications.map((notif) => (
            <MenuItem
              key={notif.id}
              onClick={() => handleMarkAsRead(notif.id)}
              sx={{
                borderBottom: '1px solid #F1F5F9',
                '&:hover': { backgroundColor: '#F8FAFC' },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 0.5,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                {notif.title}
              </Typography>
              <Typography variant="caption" sx={{ color: '#475569' }}>
                {notif.message}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5 }}>
                Click to dismiss
              </Typography>
            </MenuItem>
          ))
        )}
      </Menu>
    </Box>
  );
}
