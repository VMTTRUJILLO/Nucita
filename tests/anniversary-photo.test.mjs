import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory, IDBDatabase } from 'fake-indexeddb';
import { createPhotoStore, validatePhoto, photoDimensions, MAX_PHOTO_BYTES } from '../web/src/anniversary-photo.js';
import { letterParagraphs } from '../web/src/letter.js';
import { STORY } from '../web/config.js';

test('la foto de aniversario persiste al reabrir el diario y se puede reemplazar', async () => {
  const db = new IDBFactory();
  const first = createPhotoStore(db);
  assert.equal(await first.load(), null);
  await first.save(new Blob(['primera fotografía'], { type:'image/jpeg' }));
  const reopened = createPhotoStore(db);
  assert.equal(await (await reopened.load()).text(), 'primera fotografía');
  await reopened.save(new Blob(['nuestro aniversario'], { type:'image/jpeg' }));
  assert.equal(await (await createPhotoStore(db).load()).text(), 'nuestro aniversario');
  assert.equal(STORY.memories[12].photo,'');
  assert.match(STORY.memories[0].photo,/01-diciembre-2025/);
});

test('una foto inválida o un fallo de almacenamiento no destruye la foto guardada', async () => {
  const store = createPhotoStore(new IDBFactory());
  await store.save(new Blob(['original'], {type:'image/jpeg'}));
  await assert.rejects(store.save(new Blob(['mal'],{type:'text/html'})),/photoInvalid/);
  const transaction = IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction = function(...args) {
    if(args[1]==='readwrite')throw new DOMException('Storage full','QuotaExceededError');
    return transaction.apply(this,args);
  };
  try { await assert.rejects(store.save(new Blob(['nueva'],{type:'image/jpeg'})),/photoStorageError/); }
  finally { IDBDatabase.prototype.transaction = transaction; }
  assert.equal(await (await store.load()).text(),'original');
  await assert.rejects(createPhotoStore(null).load(),/photoStorageError/);
});

test('se validan tamaño y formato, conservando la composición de retratos y paisajes', () => {
  assert.throws(()=>validatePhoto({size:MAX_PHOTO_BYTES+1,type:'image/jpeg'}),/photoTooLarge/);
  assert.throws(()=>validatePhoto({size:100,type:'image/svg+xml'}),/photoInvalid/);
  assert.throws(()=>validatePhoto({size:0,type:'image/png'}),/photoInvalid/);
  assert.doesNotThrow(()=>validatePhoto({size:100,type:'image/heic'}));
  assert.deepEqual(photoDimensions(3000,4000),{width:1200,height:1600});
  assert.deepEqual(photoDimensions(4000,3000),{width:1600,height:1200});
  assert.deepEqual(photoDimensions(640,480),{width:640,height:480});
});

test('la carta conserva saludo, párrafos, cierre y todos los comentarios finales', () => {
  const paragraphs = letterParagraphs(STORY.finalMessage.es);
  assert.equal(paragraphs.length,8);
  assert.equal(paragraphs[0],'Mi princesita chiquita de ojitos cafés:');
  assert.match(paragraphs.at(-1),/la historia de NUCITA/);
  assert.ok(STORY.memories.every(entry=>entry.caption.es.length>200));
  assert.ok(STORY.memories.slice(0,12).every(entry=>entry.photo));
});
