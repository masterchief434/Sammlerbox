import * as SQLite from 'expo-sqlite';
import { deletePhotoFile } from './photos';

let dbPromise;

export function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('sammlerbox.db');
      await db.execAsync(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          subtitle TEXT,
          year TEXT,
          notes TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS photos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
          file TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tags (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE COLLATE NOCASE
        );
        CREATE TABLE IF NOT EXISTS item_tags (
          item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
          tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
          PRIMARY KEY (item_id, tag_id)
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

async function cleanupTags(db) {
  await db.runAsync('DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM item_tags)');
}

/* ---------- Kategorien ---------- */

export async function getCategories() {
  const db = await getDb();
  return db.getAllAsync(`
    SELECT c.id, c.name, COUNT(i.id) AS count
    FROM categories c LEFT JOIN items i ON i.category_id = c.id
    GROUP BY c.id ORDER BY c.name COLLATE NOCASE`);
}

export async function addCategory(name) {
  const db = await getDb();
  await db.runAsync('INSERT INTO categories (name) VALUES (?)', [name]);
}

export async function renameCategory(id, name) {
  const db = await getDb();
  await db.runAsync('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
}

export async function deleteCategory(id) {
  const db = await getDb();
  const files = await db.getAllAsync(
    'SELECT p.file FROM photos p JOIN items i ON i.id = p.item_id WHERE i.category_id = ?',
    [id]
  );
  await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
  await cleanupTags(db);
  await Promise.all(files.map((f) => deletePhotoFile(f.file)));
}

/* ---------- Einträge ---------- */

export async function getItems(categoryId, search = '', tagId = null) {
  const db = await getDb();
  const like = `%${search.trim()}%`;
  let sql = `
    SELECT i.*, (SELECT file FROM photos p WHERE p.item_id = i.id ORDER BY p.id LIMIT 1) AS cover
    FROM items i
    WHERE i.category_id = ?
      AND (i.title LIKE ? OR i.subtitle LIKE ? OR i.notes LIKE ?
           OR EXISTS (SELECT 1 FROM item_tags it JOIN tags t ON t.id = it.tag_id
                      WHERE it.item_id = i.id AND t.name LIKE ?))`;
  const params = [categoryId, like, like, like, like];
  if (tagId) {
    sql += ' AND EXISTS (SELECT 1 FROM item_tags it WHERE it.item_id = i.id AND it.tag_id = ?)';
    params.push(tagId);
  }
  sql += ' ORDER BY i.title COLLATE NOCASE';
  return db.getAllAsync(sql, params);
}

export async function getItem(id) {
  const db = await getDb();
  const item = await db.getFirstAsync('SELECT * FROM items WHERE id = ?', [id]);
  if (!item) return null;
  item.photos = (await db.getAllAsync('SELECT file FROM photos WHERE item_id = ? ORDER BY id', [id])).map((p) => p.file);
  item.tags = (
    await db.getAllAsync(
      'SELECT t.name FROM tags t JOIN item_tags it ON it.tag_id = t.id WHERE it.item_id = ? ORDER BY t.name COLLATE NOCASE',
      [id]
    )
  ).map((t) => t.name);
  return item;
}

export async function saveItem({ id, categoryId, title, subtitle, year, notes, photos, tags }) {
  const db = await getDb();
  let itemId = id;
  let removed = [];
  await db.withTransactionAsync(async () => {
    if (id) {
      await db.runAsync('UPDATE items SET title=?, subtitle=?, year=?, notes=? WHERE id=?', [title, subtitle, year, notes, id]);
      const old = await db.getAllAsync('SELECT file FROM photos WHERE item_id = ?', [id]);
      removed = old.map((o) => o.file).filter((f) => !photos.includes(f));
      await db.runAsync('DELETE FROM photos WHERE item_id = ?', [id]);
      await db.runAsync('DELETE FROM item_tags WHERE item_id = ?', [id]);
    } else {
      const r = await db.runAsync(
        'INSERT INTO items (category_id, title, subtitle, year, notes) VALUES (?,?,?,?,?)',
        [categoryId, title, subtitle, year, notes]
      );
      itemId = r.lastInsertRowId;
    }
    for (const f of photos) {
      await db.runAsync('INSERT INTO photos (item_id, file) VALUES (?, ?)', [itemId, f]);
    }
    for (const name of tags) {
      await db.runAsync('INSERT OR IGNORE INTO tags (name) VALUES (?)', [name]);
      const t = await db.getFirstAsync('SELECT id FROM tags WHERE name = ?', [name]);
      await db.runAsync('INSERT OR IGNORE INTO item_tags (item_id, tag_id) VALUES (?, ?)', [itemId, t.id]);
    }
  });
  await cleanupTags(db);
  await Promise.all(removed.map(deletePhotoFile));
  return itemId;
}

export async function deleteItem(id) {
  const db = await getDb();
  const files = await db.getAllAsync('SELECT file FROM photos WHERE item_id = ?', [id]);
  await db.runAsync('DELETE FROM items WHERE id = ?', [id]);
  await cleanupTags(db);
  await Promise.all(files.map((f) => deletePhotoFile(f.file)));
}

/* ---------- Tags ---------- */

export async function getAllTags() {
  const db = await getDb();
  return db.getAllAsync('SELECT id, name FROM tags ORDER BY name COLLATE NOCASE');
}

export async function getTagsForCategory(categoryId) {
  const db = await getDb();
  return db.getAllAsync(
    `SELECT DISTINCT t.id, t.name FROM tags t
     JOIN item_tags it ON it.tag_id = t.id
     JOIN items i ON i.id = it.item_id
     WHERE i.category_id = ? ORDER BY t.name COLLATE NOCASE`,
    [categoryId]
  );
}
