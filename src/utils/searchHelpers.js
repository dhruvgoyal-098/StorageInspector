import Fuse from 'fuse.js';

export class TrieNode {
  constructor() {
    this.children = {};
    this.isEnd = false;
    this.keys = [];
  }
}

export class SearchIndex {
  constructor() {
    this.root = new TrieNode();
  }

  insert(keyword, recordId) {
    let node = this.root;
    for (let char of keyword.toLowerCase()) {
      if (!node.children[char]) node.children[char] = new TrieNode();
      node = node.children[char];
      node.keys.push(recordId);
    }
    node.isEnd = true;
  }

  search(prefix) {
    let node = this.root;
    for (let char of prefix.toLowerCase()) {
      if (!node.children[char]) return [];
      node = node.children[char];
    }
    return [...new Set(node.keys)];
  }
}

export function fuzzySearch(items, keys, pattern) {
  const fuse = new Fuse(items, { keys, threshold: 0.4 });
  return fuse.search(pattern).map(result => result.item);
}