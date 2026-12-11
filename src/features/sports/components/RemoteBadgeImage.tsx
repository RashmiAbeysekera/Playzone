import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React, { useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface RemoteBadgeImageProps {
  uri: string | null | undefined;
  size: number;
  fallbackIcon?: FeatherIconName;
  circular?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Displays a remote sports badge/logo/avatar with a safe Feather icon fallback
 * when the image URL is missing or fails to load.
 */
export function RemoteBadgeImage({
  uri,
  size,
  fallbackIcon = 'shield',
  circular = false,
  style,
}: RemoteBadgeImageProps) {
  const { theme } = useTheme();
  const { colors, radii } = theme;
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const borderRadius = circular ? radii.pill : radii.md;
  const shouldShowImage = Boolean(uri) && failedUri !== uri;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: colors.elevatedSurface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {shouldShowImage && uri ? (
        <Image
          source={{ uri }}
          onError={() => setFailedUri(uri)}
          resizeMode="contain"
          style={{ width: size - 8, height: size - 8 }}
        />
      ) : (
        <Feather
          name={fallbackIcon}
          size={Math.round(size * 0.45)}
          color={colors.textSecondary}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
