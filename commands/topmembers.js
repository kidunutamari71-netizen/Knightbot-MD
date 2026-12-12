const fs = require('fs');
const path = require('path');

const dataFilePath = path.join(__dirname, '..', 'data', 'messageCount.json');

function loadMessageCounts() {
    if (fs.existsSync(dataFilePath)) {
        const data = fs.readFileSync(dataFilePath);
        return JSON.parse(data);
    }
    return {};
}

function saveMessageCounts(messageCounts) {
    fs.writeFileSync(dataFilePath, JSON.stringify(messageCounts, null, 2));
}

function incrementMessageCount(groupId, userId) {
    const messageCounts = loadMessageCounts();

    if (!messageCounts[groupId]) {
        messageCounts[groupId] = {};
    }

    if (!messageCounts[groupId][userId]) {
        messageCounts[groupId][userId] = 0;
    }

    messageCounts[groupId][userId] += 1;

    saveMessageCounts(messageCounts);
}

function topMembers(sock, chatId, isGroup) {
    if (!isGroup) {
        sock.sendMessage(chatId, { text: 'This command is only available in group chats.' });
        return;
    }

    const messageCounts = loadMessageCounts();
    const groupCounts = messageCounts[chatId] || {};

 let message = 
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'rankData.json');
const RESET_TIME = 12 * 60 * 60 * 1000;

function loadData() {
    try {
        if (fs.existsSync(dataFile)) {
            return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
        }
    } catch (err) {
        console.error('Rank data error:', err);
    }
    return {};
}

function saveData(data) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function getGroupData(data, groupId) {
    const now = Date.now();
    let group = data[groupId];

    if (!group || !group.nextResetAt) {
        group = {
            counts: {},
            nextResetAt: now + RESET_TIME
        };
        data[groupId] = group;
    }

    if (now >= group.nextResetAt) {
        const periods = Math.floor(
            (now - group.nextResetAt) / RESET_TIME
        ) + 1;

        group.counts = {};
        group.nextResetAt += periods * RESET_TIME;
    }

    return group;
}

function incrementMessageCount(groupId, userId) {
    if (!groupId.endsWith('@g.us')) return;
    if (!userId) return;

    const data = loadData();
    const group = getGroupData(data, groupId);

    group.counts[userId] =
        (Number(group.counts[userId]) || 0) + 1;

    saveData(data);
}

function topMembers(sock, chatId, isGroup) {
    if (!isGroup) {
        return sock.sendMessage(chatId, {
            text: 'This command is only available in groups.'
        });
    }

    const data = loadData();
    const group = getGroupData(data, chatId);

    saveData(data);

    const sortedMembers = Object.entries(group.counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    if (sortedMembers.length === 0) {
        return sock.sendMessage(chatId, {
            text: '🏆 RANKING\n\nNo messages recorded yet. Start chatting!'
        });
    }

    let message = '🏆 TOP 10 CHAT RANKING 🏆\n\n';

    sortedMembers.forEach(([userId, count], index) => {
        const medals = ['🥇', '🥈', '🥉'];
        const medal = medals[index] || '🏅';

        message += `${medal} ${index + 1}. @${userId.split('@')[0]}\n`;
        message += `💬 Messages: ${count}\n\n`;
    });

    const remaining = Math.max(
        0,
        group.nextResetAt - Date.now()
    );

    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);

    message += `⏳ Next reset in: ${hours}h ${minutes}m`;

    return sock.sendMessage(chatId, {
        text: message,
        mentions: sortedMembers.map(([userId]) => userId)
    });
}

module.exports = { incrementMessageCount, topMembers };


    if (sortedMembers.length === 0) {
        sock.sendMessage(chatId, { text: 'No message activity recorded yet.' });
        return;
    }

    let message = '🏆 Top Members Based on Message Count:\n\n';
    sortedMembers.forEach(([userId, count], index) => {
        message += `${index + 1}. @${userId.split('@')[0]} - ${count} messages\n`;
    });

    sock.sendMessage(chatId, { text: message, mentions: sortedMembers.map(([userId]) => userId) });
}

module.exports = { incrementMessageCount, topMembers };
