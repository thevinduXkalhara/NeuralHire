const model = require('./delivery.model');
function invalid(message) { return Object.assign(new Error(message), { statusCode: 400 }); }
function idOf(raw) {
    const id = Number(raw);
    if (!/^\d+$/.test(String(raw)) || !Number.isInteger(id) || id < 1 || id > 2147483647) throw invalid('Invalid assignment ID.');
    return id;
}
function text(value, max, name) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw invalid(`Enter valid ${name} (maximum ${max} characters).`);
    return value.trim();
}
async function submitDelivery(id, userId, data) {
    const link = text(data?.deliveryLink, 2048, 'delivery link');
    let url;
    try { url = new URL(link); } catch { throw invalid('Enter a valid HTTPS delivery link.'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw invalid('Enter a valid HTTPS delivery link.');
    return model.submitDelivery(idOf(id), userId, link, text(data?.completionNotes, 2000, 'completion notes'));
}
async function requestRevision(id, userId, data) {
    return model.requestRevision(idOf(id), userId, text(data?.feedback, 2000, 'revision feedback'));
}
module.exports = { submitDelivery, requestRevision };
