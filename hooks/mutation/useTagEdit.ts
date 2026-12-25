import { Tag, TagInsert, tagTable, TagUpdate, cardTagTable } from '@/db/schema';
import { db } from '@/lib/db';
import { eq, inArray } from 'drizzle-orm';

export default function useTagEdit() {
  const create = async (tag: TagInsert) => {
    const [newTag] = await db.insert(tagTable).values(tag).returning({ id: tagTable.id });
    return newTag.id;
  };

  const update = async (id: Tag['id'], tag: Partial<TagUpdate>) => {
    return db.transaction((tx) => {
      const [updatedTag] = tx
        .update(tagTable)
        .set(tag)
        .where(eq(tagTable.id, id))
        .returning()
        .all();

      if (tag.cardList) {
        tx.delete(cardTagTable).where(eq(cardTagTable.tagId, id)).run();
        if (tag.cardList.length > 0) {
          const relations = tag.cardList.map((e) => ({
            cardId: e,
            tagId: id,
          }));
          tx.insert(cardTagTable).values(relations).run();
        }
      }

      return updatedTag;
    });
  };

  const deleteMany = async (ids: Tag['id'][]) => {
    return await db.delete(tagTable).where(inArray(tagTable.id, ids));
  };

  return { create, update, deleteMany };
}
