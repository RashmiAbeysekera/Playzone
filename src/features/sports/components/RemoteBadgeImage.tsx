import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import React, { useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../../theme/colors';
import { radii } from '../../../theme/spacing';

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
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
