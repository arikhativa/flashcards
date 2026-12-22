import SearchInput from '@/components/form/SearchInput';
import { THEME } from '@/lib/theme';
import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { BackHandler, View } from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  search?: string;
  onChangeText: (text: string) => void;
  children: React.ReactNode;
}

function Backdrop(props: BottomSheetBackdropProps) {
  return (
    <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.3} />
  );
}

export function BottomSheetList({ visible, onClose, search, onChangeText, children }: Props) {
  const { colorScheme } = useColorScheme();

  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <BottomSheet
      index={0}
      snapPoints={['85%', '100%']}
      enableDynamicSizing={false}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={{
        borderTopWidth: 25,
        backgroundColor: THEME[colorScheme || 'light'].background,
        borderColor: THEME[colorScheme || 'light'].primary,
      }}
      backdropComponent={Backdrop}>
      <BottomSheetView style={{ flex: 1 }}>
        <View className="px-4 pt-4">
          <SearchInput
            placeholder="Search..."
            value={search}
            onChangeText={onChangeText}
            autoCorrect={false}
            className="h-12 rounded-md border border-input bg-background px-3 py-2"
          />
        </View>
        {children}
      </BottomSheetView>
    </BottomSheet>
  );
}
