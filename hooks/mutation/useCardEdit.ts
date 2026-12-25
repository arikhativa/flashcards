import { Card, CardInsert, cardTable, cardTagTable, CardUpdate } from '@/db/schema';
import { db } from '@/lib/db';
import { eq, inArray } from 'drizzle-orm';

export default function useCardEdit() {
  const create = async (card: CardInsert) => {
    const [newCard] = await db.insert(cardTable).values(card).returning({ id: cardTable.id });
    return newCard.id;
  };

  const update = async (id: Card['id'], card: Partial<CardUpdate>) => {
    return db.transaction((tx) => {
      const [updatedCard] = tx
        .update(cardTable)
        .set(card)
        .where(eq(cardTable.id, id))
        .returning()
        .all();

      if (card.tagList) {
        tx.delete(cardTagTable).where(eq(cardTagTable.cardId, id)).run();
        if (card.tagList.length > 0) {
          const relations = card.tagList.map((e) => ({
            cardId: id,
            tagId: e,
          }));
          tx.insert(cardTagTable).values(relations).run();
        }
      }

      return updatedCard;
    });
  };

  const deleteMany = async (ids: Card['id'][]) => {
    return await db.delete(cardTable).where(inArray(cardTable.id, ids));
  };

  const markTested = async (ids: Card['id'][]) => {
    if (!ids.length) return;
    await db.update(cardTable).set({ testedAt: new Date() }).where(inArray(cardTable.id, ids));
  };

  return { deleteMany, create, update, markTested };
}
