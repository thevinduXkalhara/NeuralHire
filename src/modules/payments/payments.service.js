const model = require('./payments.model');
function invalid(message) { return Object.assign(new Error(message), { statusCode: 400 }); }
async function createPayment(userId, data) {
    const { assignmentId, paymentMethod, paymentDate, transactionReference, receiptLink } = data || {};
    const id = Number(assignmentId);
    if (!['string','number'].includes(typeof assignmentId) || !/^\d+$/.test(String(assignmentId)) || !Number.isInteger(id) || id < 1 || id > 2147483647) throw invalid('Invalid assignment ID.');
    if (!['Bank Transfer','Other Offline Method','Simulated'].includes(paymentMethod)) throw invalid('Select a demonstration payment method.');
    if (typeof paymentDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) throw invalid('Enter a valid payment date.');
    const date = new Date(paymentDate + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== paymentDate || paymentDate < '0001-01-01') throw invalid('Enter a valid payment date.');
    if (typeof transactionReference !== 'string' || !transactionReference.trim() || transactionReference.trim().length > 96) throw invalid('Enter a demonstration reference (1–96 characters).');
    let link = null;
    if (receiptLink != null && receiptLink !== '') {
        if (typeof receiptLink !== 'string' || receiptLink.length > 2048) throw invalid('Invalid receipt link.');
        let url;
        try { url = new URL(receiptLink); } catch { throw invalid('Enter a valid HTTPS Google Drive receipt link.'); }
        if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com' || url.username || url.password) throw invalid('Enter a valid HTTPS Google Drive receipt link.');
        link = receiptLink.trim();
    }
    return model.createPayment(id, userId, { method: paymentMethod, date: paymentDate, reference: transactionReference.trim(), receiptLink: link });
}
async function listMyPayments(userId, role) { return model.getMyPayments(userId, role); }
module.exports = { createPayment, listMyPayments };
