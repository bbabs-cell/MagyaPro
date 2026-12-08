import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { prisma, createTestStore, resetDatabase, type TestStore } from './helpers';
import { assertStoreLinks } from '@/lib/boutique/store-tenant';
import { NotFoundError } from '@/lib/errors';

/**
 * Une fiche produit ou une catégorie ne peut désigner que des fiches de sa
 * propre boutique : catégorie, marque, fournisseur. Un identifiant d'une
 * autre boutique est refusé comme s'il n'existait pas.
 */
describe('Boutique — fiches liées', () => {
  let mine: TestStore;
  let other: TestStore;

  beforeAll(async () => {
    await resetDatabase();
    mine = await createTestStore();
    other = await createTestStore();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('accepte les fiches de la boutique, et l’absence de fiche', async () => {
    await expect(assertStoreLinks(mine.store.id, { categoryId: mine.category.id })).resolves.toBeUndefined();
    await expect(assertStoreLinks(mine.store.id, { categoryId: null, brandId: undefined })).resolves.toBeUndefined();
  });

  it('refuse la catégorie, la marque ou le fournisseur d’une autre boutique', async () => {
    const brand = await prisma.brand.create({ data: { storeId: other.store.id, name: 'Marque voisine' } });
    const supplier = await prisma.supplier.create({ data: { storeId: other.store.id, name: 'Fournisseur voisin' } });

    await expect(assertStoreLinks(mine.store.id, { categoryId: other.category.id })).rejects.toBeInstanceOf(NotFoundError);
    await expect(assertStoreLinks(mine.store.id, { brandId: brand.id })).rejects.toBeInstanceOf(NotFoundError);
    await expect(assertStoreLinks(mine.store.id, { supplierId: supplier.id })).rejects.toBeInstanceOf(NotFoundError);
  });
});
