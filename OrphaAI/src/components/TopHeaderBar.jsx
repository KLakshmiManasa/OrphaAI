import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { COLORS } from '../theme/colors';
import { userLabel } from '../utils/drugFormatters';
import { useResponsiveLayout } from '../utils/responsive';
import { ORPHAAI_ICON } from './CommonUI';

const DESKTOP_NAV_ITEMS = [
  { name: 'Home', label: 'Home' },
  { name: 'Predict', label: 'Predict' },
  { name: 'Network', label: 'Interaction Network' },
  { name: 'Drugs', label: 'Drug Library' },
  { name: 'Diseases', label: 'Disease Library' },
];

export default function TopHeaderBar({
  onPressHome,
  onPressSignIn,
  activeRoute = 'Home',
  onSelectRoute,
}) {
  const { user, logout } = useAuth();
  const { isDesktopWeb } = useResponsiveLayout();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = userLabel(user);
  const initial = displayName ? displayName[0].toUpperCase() : 'U';

  return (
    <SafeAreaView edges={['top']} style={styles.safeTop}>
      <View style={[styles.barOuter, isDesktopWeb && styles.barOuterDesktop]}>
        <View style={[styles.bar, isDesktopWeb && styles.barDesktop]}>
          <Pressable testID="header-brand-home" onPress={onPressHome} style={styles.brandRow}>
            <Image
              source={ORPHAAI_ICON}
              style={[styles.logo, isDesktopWeb && styles.logoDesktop]}
              resizeMode="contain"
            />
            <Text style={[styles.brandText, isDesktopWeb && styles.brandTextDesktop]}>
              Orpha<Text style={{ color: COLORS.emerald700 }}>AI</Text>
            </Text>
            <View style={styles.biomedBadge}>
              <Text style={styles.biomedText}>BIOMED</Text>
            </View>
          </Pressable>

          {isDesktopWeb && (
            <View style={styles.desktopNavGroup} testID="desktop-top-nav">
              {DESKTOP_NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.name;
                return (
                  <Pressable
                    key={item.name}
                    testID={`desktop-nav-${item.name.toLowerCase()}`}
                    onPress={() => (onSelectRoute ? onSelectRoute(item.name) : onPressHome?.())}
                    style={[styles.desktopNavItem, isActive && styles.desktopNavItemActive]}
                  >
                    <Text style={[styles.desktopNavText, isActive && styles.desktopNavTextActive]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={styles.rightRow}>
            {user ? (
              <Pressable
                testID="header-profile-btn"
                onPress={() => setMenuOpen(true)}
                style={[styles.profilePill, isDesktopWeb && styles.profilePillDesktop]}
                accessibilityLabel="User Profile"
              >
                {user.avatarUrl ? (
                  <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarInitial}>{initial}</Text>
                  </View>
                )}
                {isDesktopWeb && Boolean(displayName) && (
                  <Text style={styles.desktopUserLabel} numberOfLines={1}>
                    {displayName}
                  </Text>
                )}
                <Ionicons name="chevron-down" size={14} color={COLORS.gray600} />
              </Pressable>
            ) : (
              <Pressable testID="header-signin-btn" onPress={onPressSignIn} style={styles.signInBtn}>
                <Text style={styles.signInText}>Sign In</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.profileCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarCircleLg}>
                <Text style={styles.avatarInitialLg}>{initial}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {displayName}
                </Text>
                <Text style={styles.profileEmail} numberOfLines={1}>
                  {user?.email || ''}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Pressable
              testID="header-signout-btn"
              onPress={async () => {
                setMenuOpen(false);
                await logout();
                onPressHome();
              }}
              style={styles.logoutBtn}
            >
              <Ionicons name="log-out-outline" size={16} color={COLORS.coral} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeTop: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  barOuter: {
    width: '100%',
  },
  barOuterDesktop: {
    alignItems: 'center',
  },
  bar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    width: '100%',
  },
  barDesktop: {
    height: 64,
    maxWidth: 1280,
    paddingHorizontal: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 32,
    height: 32,
  },
  logoDesktop: {
    width: 36,
    height: 36,
  },
  brandText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.slate900,
    letterSpacing: -0.4,
  },
  brandTextDesktop: {
    fontSize: 20,
  },
  biomedBadge: {
    backgroundColor: COLORS.emerald900,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  biomedText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  desktopNavGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.gray50,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  desktopNavItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  desktopNavItemActive: {
    backgroundColor: COLORS.tealBg,
  },
  desktopNavText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray600,
  },
  desktopNavTextActive: {
    fontWeight: '700',
    color: COLORS.emerald900,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 4,
    paddingRight: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    backgroundColor: COLORS.white,
  },
  profilePillDesktop: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 8,
  },
  desktopUserLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.slate900,
    maxWidth: 140,
  },
  avatarImg: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.emerald900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  signInBtn: {
    backgroundColor: COLORS.emerald900,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  signInText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 64,
    paddingRight: 16,
  },
  profileCard: {
    width: 250,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircleLg: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.emerald900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialLg: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  profileEmail: {
    fontSize: 12,
    color: COLORS.gray600,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray100,
    marginVertical: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.coralBorder,
    backgroundColor: COLORS.coralBg,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.coral,
  },
});
