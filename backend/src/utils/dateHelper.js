// Helper untuk WIB (UTC+7)
function getTodayWIB() {
    const now = new Date();
    now.setHours(now.getHours() + 7);
    return now.toISOString().split('T')[0];
}

function getCurrentWIB() {
    const now = new Date();
    now.setHours(now.getHours() + 7);
    return now;
}

function formatWIB(date) {
    const d = new Date(date);
    d.setHours(d.getHours() + 7);
    return d;
}

function formatDateWIB(date) {
    const d = new Date(date);
    d.setHours(d.getHours() + 7);
    return d.toISOString().split('T')[0];
}

function formatDateTimeWIB(date) {
    const d = new Date(date);
    d.setHours(d.getHours() + 7);
    return d.toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

module.exports = { getTodayWIB, getCurrentWIB, formatWIB, formatDateWIB, formatDateTimeWIB };