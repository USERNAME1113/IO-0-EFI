if (db.countingChannelId && message.channel.id === db.countingChannelId) {
    const nextNumber = db.currentCount + 1;
    // שימוש ב-trim() ובדיקה נקייה של המספר שמתאימה לכל גרסאות Node.js
    const parsedContent = parseInt(message.content.trim(), 10);

    // אם זה לא מספר - מוחקים את ההודעה בשקט
    if (isNaN(parsedContent)) {
        return message.delete().catch(function() {});
    }

    // בדיקה אם אותו משתמש מנסה לספור פעמיים ברצף
    if (message.author.id === db.lastCounterId) {
        message.delete().catch(function() {});
        return message.channel.send(`❌ ${message.author}, אתה לא יכול לספור פעמיים ברצף! המספר הבא הוא עדיין **${nextNumber}**.`)
            .then(function(m) {
                setTimeout(function() { m.delete().catch(function() {}); }, 5000);
            });
    }

    // אם המספר שנכתב אינו המספר הבא ברצף (הספירה נהרסה)
    if (parsedContent !== nextNumber) {
        message.delete().catch(function() {});
        
        // איפוס הספירה בבסיס הנתונים כדי להתחיל מ-1 מחדש
        db.currentCount = 0;
        db.lastCounterId = null;
        saveDB();

        return message.channel.send(`❌ ${message.author} הרס את הספירה! מתחילים מחדש מ-1.`)
            .then(function(m) {
                setTimeout(function() { m.delete().catch(function() {}); }, 5000);
            });
    }

    // ספירה תקינה - עדכון בסיס הנתונים
    db.currentCount = nextNumber;
    db.lastCounterId = message.author.id;
    saveDB();
    
    return message.react('✅').catch(function() {});
}

// פקודות מנהלים (Staff)
if (!message.content.startsWith('!')) return;
const args = message.content.slice(1).trim().split(/ +/);
const command = args.shift().toLowerCase();

// בדיקה אם המשתמש הוא איש צוות
const isStaff = message.member && message.member.roles.cache.has(STAFF_ROLE_ID);
if (!isStaff) return;

// פקודת הגדרת חדר ספירה החדש
if (command === 'sc') {
    const chan = message.mentions.channels.first();
    if (!chan) return message.reply("❌ תייג את חדר הספירה: `!sc #channel`");
    
    db.countingChannelId = chan.id;
    db.currentCount = 0; // מאפס את הספירה כדי שהמספר הראשון שצריך לכתוב יהיה 1
    db.lastCounterId = null;
    saveDB();
    
    return message.reply(`🔢 חדר הספירה הוגדר ל: ${chan}. הספירה מתחילה מ-1!`);
}
