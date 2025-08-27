import React, { createContext, useContext, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

type AlertDialogContextValue = {
  open: boolean;
  setOpen: (v: boolean) => void;
};

const AlertDialogContext = createContext<AlertDialogContextValue | null>(null);

type RootProps = React.PropsWithChildren<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

export function AlertDialog({ children, open, onOpenChange }: RootProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof open === 'boolean';
  const actualOpen = isControlled ? open! : internalOpen;
  const setOpen = (v: boolean) => {
    if (!isControlled) setInternalOpen(v);
    onOpenChange?.(v);
  };
  const value = useMemo(() => ({ open: actualOpen, setOpen }), [actualOpen]);
  return <AlertDialogContext.Provider value={value}>{children}</AlertDialogContext.Provider>;
}

export function AlertDialogTrigger({ children }: React.PropsWithChildren) {
  const ctx = useAlertDialogCtx();
  return (
    <Pressable onPress={() => ctx.setOpen(true)} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export function AlertDialogContent({ children }: React.PropsWithChildren) {
  const ctx = useAlertDialogCtx();
  return (
    <Modal transparent animationType="fade" visible={ctx.open} onRequestClose={() => ctx.setOpen(false)}>
      <View style={styles.backdrop}>
        <View style={styles.card}>{children}</View>
      </View>
    </Modal>
  );
}

export function AlertDialogHeader({ children }: React.PropsWithChildren) {
  return <View style={{ marginBottom: 12 }}>{children}</View>;
}

export function AlertDialogTitle({ children }: React.PropsWithChildren) {
  return <View style={{ marginBottom: 4 }}>{children}</View>;
}

export function AlertDialogDescription({ children }: React.PropsWithChildren) {
  return <View>{children}</View>;
}

export function AlertDialogFooter({ children }: React.PropsWithChildren) {
  return <View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>{children}</View>;
}

export function AlertDialogCancel({ children }: React.PropsWithChildren) {
  const ctx = useAlertDialogCtx();
  return (
    <Pressable onPress={() => ctx.setOpen(false)} style={styles.button} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export function AlertDialogAction({ children, onPress }: React.PropsWithChildren<{ onPress?: () => void }>) {
  const ctx = useAlertDialogCtx();
  return (
    <Pressable
      onPress={() => {
        onPress?.();
        ctx.setOpen(false);
      }}
      style={[styles.button, styles.buttonPrimary]}
      accessibilityRole="button"
    >
      {children}
    </Pressable>
  );
}

function useAlertDialogCtx() {
  const ctx = useContext(AlertDialogContext);
  if (!ctx) throw new Error('AlertDialog components must be used within <AlertDialog>');
  return ctx;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 12,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  buttonPrimary: {
    backgroundColor: '#007bff',
  },
});


