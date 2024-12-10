// (early prototype) flat conversation store.
// Replaced by inbox.js (SLA + handled-by) and mockApi.js.
const items = [];
function add(x) { items.unshift(x); return x; }
function all() { return items; }
module.exports = { add, all, items };
