import * as Diff from 'diff';

export function compareObjects(objA, objB) {
  const strA = JSON.stringify(objA, null, 2);
  const strB = JSON.stringify(objB, null, 2);
  return Diff.diffLines(strA, strB);
}

export function getAddedKeys(oldObj, newObj) {
  const oldKeys = new Set(Object.keys(oldObj));
  const newKeys = Object.keys(newObj);
  return newKeys.filter(key => !oldKeys.has(key));
}

export function getRemovedKeys(oldObj, newObj) {
  const oldKeys = Object.keys(oldObj);
  const newKeys = new Set(Object.keys(newObj));
  return oldKeys.filter(key => !newKeys.has(key));
}