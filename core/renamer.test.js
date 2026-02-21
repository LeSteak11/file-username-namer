const { test, describe } = require('node:test');
const assert = require('node:assert');
const { normalizeUsername, isAlreadyPrefixed, generateNewFilename } = require('./renamer.js');

describe('normalizeUsername', () => {
  test('trims whitespace', () => {
    assert.strictEqual(normalizeUsername('  username  '), 'username');
  });
  
  test('replaces spaces with underscores', () => {
    assert.strictEqual(normalizeUsername('user name'), 'user_name');
  });
  
  test('removes illegal Windows characters', () => {
    assert.strictEqual(normalizeUsername('user<>:"/\\|?*name'), 'username');
  });
  
  test('returns null for empty string', () => {
    assert.strictEqual(normalizeUsername(''), null);
  });
  
  test('returns null for whitespace-only string', () => {
    assert.strictEqual(normalizeUsername('   '), null);
  });
  
  test('returns null when all chars are illegal', () => {
    assert.strictEqual(normalizeUsername('<>?*'), null);
  });
  
  test('handles normal username', () => {
    assert.strictEqual(normalizeUsername('__blondie__'), '__blondie__');
  });
});

describe('isAlreadyPrefixed', () => {
  test('returns true when file starts with username_', () => {
    assert.strictEqual(isAlreadyPrefixed('user_file.jpg', 'user'), true);
  });
  
  test('returns false when file does not start with username_', () => {
    assert.strictEqual(isAlreadyPrefixed('file.jpg', 'user'), false);
  });
  
  test('returns false for partial match', () => {
    assert.strictEqual(isAlreadyPrefixed('username_file.jpg', 'user'), false);
  });
});

describe('generateNewFilename', () => {
  test('generates simple prefixed name', () => {
    const result = generateNewFilename('photo.jpg', 'user');
    assert.strictEqual(result, 'user_photo.jpg');
  });
  
  test('handles collision by adding suffix', () => {
    const existing = new Set(['user_photo.jpg']);
    const result = generateNewFilename('photo.jpg', 'user', existing);
    assert.strictEqual(result, 'user_photo_1.jpg');
  });
  
  test('handles multiple collisions', () => {
    const existing = new Set(['user_photo.jpg', 'user_photo_1.jpg', 'user_photo_2.jpg']);
    const result = generateNewFilename('photo.jpg', 'user', existing);
    assert.strictEqual(result, 'user_photo_3.jpg');
  });
  
  test('preserves file extension', () => {
    const result = generateNewFilename('video.mp4', '__blondie__');
    assert.strictEqual(result, '__blondie___video.mp4');
  });
  
  test('handles files without extension', () => {
    const result = generateNewFilename('README', 'user');
    assert.strictEqual(result, 'user_README');
  });
});
