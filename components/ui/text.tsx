import { ThemedText } from '@/components/ThemedText';
import React from 'react';

type TextProps = React.ComponentProps<typeof ThemedText>;

export function Text(props: TextProps) {
  return <ThemedText {...props} />;
}


