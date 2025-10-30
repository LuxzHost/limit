const TelegramBot = require('node-telegram-bot-api');
const { token, ownerId } = require('./config');
const bot = new TelegramBot(token, { polling: true });

bot.onText(/^\/start$/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name;

  const message = `Hai ${firstName}, selamat datang di bot limit @luxzopicial 🤖

\`\`\`
ʙɪɴɢᴜɴɢ ᴍᴀᴜ ʜᴜʙᴜɴɢɪɴ @luxzopicial ᴛᴀᴘɪ ᴀɴᴅᴀ ʟɪᴍɪᴛ? ʟᴇᴡᴀᴛ ʙᴏᴛ sɪɴɪ ᴀᴊᴀ, ᴅɪ ᴊᴀᴍɪɴ ᴘᴇsᴀɴ ᴀɴᴅᴀ ʟᴀɴɢsᴜɴɢ sᴀᴍᴘᴀɪ ᴋᴇ @luxzopicial
\`\`\``;

  bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;

    if (chatId.toString() === ownerId.toString()) {
        if (msg.reply_to_message) {
            const originalCaption = msg.reply_to_message.caption || msg.reply_to_message.text;
            const match = originalCaption && originalCaption.match(/ID: (\d+)/);

            if (match) {
                const targetId = match[1];

                try {
                    if (msg.text) {
                        await bot.sendChatAction(targetId, 'typing');
                        await bot.sendMessage(targetId, `✉️ Balasan dari Owner:\n${msg.text}`);
                        await bot.sendMessage(chatId, 'Balasan teks berhasil dikirim.');
                    } else if (msg.photo) {
                        await bot.sendChatAction(targetId, 'upload_photo');
                        const photo = msg.photo[msg.photo.length - 1].file_id;
                        await bot.sendPhoto(targetId, photo, { caption: msg.caption || '' });
                        await bot.sendMessage(chatId, 'Foto balasan berhasil dikirim.');
                    } else if (msg.video) {
                        await bot.sendChatAction(targetId, 'upload_video');
                        await bot.sendVideo(targetId, msg.video.file_id, { caption: msg.caption || '' });
                        await bot.sendMessage(chatId, 'Video balasan berhasil dikirim.');
                    } else if (msg.sticker) {
                        await bot.sendChatAction(targetId, 'choose_sticker');
                        await bot.sendSticker(targetId, msg.sticker.file_id);
                        await bot.sendMessage(chatId, 'Stiker balasan berhasil dikirim.');
                    } else if (msg.document) {
                        await bot.sendChatAction(targetId, 'upload_document');
                        await bot.sendDocument(targetId, msg.document.file_id, { caption: msg.caption || '' });
                        await bot.sendMessage(chatId, 'Dokumen balasan berhasil dikirim.');
                    } else {
                        await bot.sendMessage(chatId, 'Jenis balasan tidak didukung.');
                    }
                } catch (err) {
                    console.error(err);
                    await bot.sendMessage(chatId, 'Gagal mengirim balasan.');
                }
            } else {
                await bot.sendMessage(chatId, 'Gagal membaca ID target dari pesan reply.');
            }
        } else {
            await bot.sendMessage(chatId, 'Balaslah langsung ke pesan yang diforward untuk membalas user.');
        }
        return;
    }

    const displayName = msg.from.username
    ? `@${msg.from.username}`
    : `${msg.from.first_name || ''}${msg.from.last_name ? ' ' + msg.from.last_name : ''}`.trim() || 'Tidak dikenal';
    const userInfo = `Dari ${displayName} (ID: ${chatId}):`;

    if (msg.text) {
        await bot.sendMessage(ownerId, `${userInfo}\n${msg.text}`);
    } 
    else if (msg.photo) {
        const photo = msg.photo[msg.photo.length - 1].file_id;
        const caption = msg.caption ? msg.caption : '';
        await bot.sendPhoto(ownerId, photo, { caption: `${userInfo}\n${caption}` });
    } 
    else if (msg.video) {
        const caption = msg.caption ? msg.caption : '';
        await bot.sendVideo(ownerId, msg.video.file_id, { caption: `${userInfo}\n${caption}` });
    } 
    else if (msg.sticker) {
        await bot.sendSticker(ownerId, msg.sticker.file_id);
        await bot.sendMessage(ownerId, `${userInfo}\nMengirim Stiker.`);
    } 
    else if (msg.document) {
        const caption = msg.caption ? msg.caption : '';
        await bot.sendDocument(ownerId, msg.document.file_id, { caption: `${userInfo}\n${caption}` });
    } 
    else {
        await bot.sendMessage(ownerId, `${userInfo}\nMengirim jenis file yang tidak dikenali.`);
    }
});

bot.on('polling_error', (error) => {
    console.error(error);
});