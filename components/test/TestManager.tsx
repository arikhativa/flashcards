import { Alert, Keyboard, View } from 'react-native';
import CarouselWrapper, { CarouselWrapperRef } from '@/components/CarouselWrapper';
import { useTest } from '@/components/provider/TestProvider';
import CardTest, { CardTestRef } from '@/components/test/CardTest';
import TestFinishScreen from '@/components/test/TestFinishScreen';
import { Typography } from '@/components/ui/text';
import { AUTO_SCROLL_DELAY } from '@/lib/constants';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import useCardEdit from '@/hooks/mutation/useCardEdit';
import { queryKeyStore } from '@/lib/queryKeyStore';
import { useVisibleScreenHeight } from '@/hooks/useVisibleScreenHeight';

export default function TestManager() {
  const carouselWrapperRef = useRef<CarouselWrapperRef>(null);
  const { cardsToTest, metadataList, setMetadataList } = useTest();
  const [lock, setLock] = useState(false);
  const completed = useRef(false);
  const queryClient = useQueryClient();
  const { markTested } = useCardEdit();
  const { mutate } = useMutation({
    mutationFn: markTested,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeyStore.cards._def }),
        queryClient.invalidateQueries({ queryKey: queryKeyStore.tag._def }),
      ]),
    onError: (error) => {
      console.error('Failed to mark cards as tested', error);
      Alert.alert('Could not save test', 'The cards were not marked as tested.');
    },
  });

  const visibleScreenHeight = useVisibleScreenHeight();

  const cardTestRef = useRef<CardTestRef[]>([]);

  const scrollToNextPage = () => {
    if (carouselWrapperRef.current) {
      carouselWrapperRef.current.scrollToNextPage();

      if (
        cardTestRef.current &&
        carouselWrapperRef.current.currentIndex() + 1 < cardTestRef.current.length
      ) {
        cardTestRef.current[carouselWrapperRef.current.currentIndex() + 1].focusOnTextInput();
      }
    }
  };

  const onSnapToItem = (index: number) => {
    if (completed.current || !cardsToTest.length || index !== cardsToTest.length) return;
    completed.current = true;
    setLock(true);
    mutate(cardsToTest.map((card) => card.id));
  };

  const updateAnswer = (index: number, newAnswer: string) => {
    setMetadataList((prev) =>
      prev.map((card, i) => (i === index ? { ...card, answer: newAnswer } : card))
    );
  };

  const updateSuccess = (index: number, newSuccess: boolean) => {
    if (metadataList[index].success === undefined) {
      setTimeout(() => {
        const cur = carouselWrapperRef.current?.currentIndex();
        if (cur === index) {
          if (cur === cardsToTest.length - 1) {
            Keyboard.dismiss();
          }
          scrollToNextPage();
        }
      }, AUTO_SCROLL_DELAY);
    }
    setMetadataList((prev) =>
      prev.map((card, i) => (i === index ? { ...card, success: newSuccess } : card))
    );
  };

  const renderItem = ({ index }: { index: number }): React.JSX.Element => {
    if (!cardsToTest.length || !metadataList.length) {
      return <Typography>No Cards</Typography>; // TODO make this better
    }

    if (index < cardsToTest.length) {
      return (
        <CardTest
          visibleScreenHeight={visibleScreenHeight}
          ref={(ref: any) => (cardTestRef.current[index] = ref)}
          index={index}
          length={cardsToTest.length}
          card={cardsToTest[index]}
          cardMeta={metadataList[index]}
          onChangeAnswer={updateAnswer}
          onChangeSuccess={updateSuccess}
          hideSideA={metadataList.length ? metadataList[index].hideSideA : undefined}
        />
      );
    }

    return <TestFinishScreen />;
  };


  return (
    <View className="flex-1">
      <CarouselWrapper
        ref={carouselWrapperRef}
        length={cardsToTest.length ? cardsToTest.length : 0}
        enabled={!lock}
        onSnapToItem={onSnapToItem}
        renderItem={renderItem}
      />
    </View>
  );
}
