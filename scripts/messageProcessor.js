const Message = require('../models/Message');
const Status = require('../models/Status');

async function processPayload(payload) {
  let messages = [];
  let statuses = [];

  // WHATSAPP WEBHOOK FORMAT
  if (payload.metaData?.entry?.length) {
    for (const entry of payload.metaData.entry) {
      for (const change of entry.changes || []) {
        const contacts = change.value?.contacts || [];

        // Extract messages
        if (Array.isArray(change.value?.messages)) {
          for (const m of change.value.messages) {
            const contact = contacts.find(c => c.wa_id) || {};
            messages.push({
              wa_id: contact.wa_id || 'unknown',
              meta_msg_id: m.id,
              direction: m.from ? 'in' : 'out',
              type: m.type || 'text',
              text: m.text?.body || null,
              mediaUrl: m.image?.url || m.document?.url || null,
              status: 'sent',
              timestamp: m.timestamp ? new Date(Number(m.timestamp) * 1000) : new Date(),
              contactName: contact.profile?.name || null,
              contactNumber: contact.wa_id || null,
              raw: m
            });
          }
        }

        // Extract statuses
        if (Array.isArray(change.value?.statuses)) {
          for (const s of change.value.statuses) {
            statuses.push({
              message_id: s.id,
              status: s.status,
              timestamp: s.timestamp ? new Date(Number(s.timestamp) * 1000) : new Date(),
              recipient_id: s.recipient_id || null,
              raw: s
            });
          }
        }
      }
    }
  }

  // Remove duplicates
  messages = dedupeById(messages, 'meta_msg_id');
  statuses = dedupeById(statuses, 'message_id');

  // Insert into DB
  let insertedCount = 0;
  let statusCount = 0;

  if (messages.length) {
    const inserted = await Message.insertMany(messages, { ordered: false }).catch(() => []);
    insertedCount = inserted.length || 0;
  }

  if (statuses.length) {
    const insertedStatuses = await Status.insertMany(statuses, { ordered: false }).catch(() => []);
    statusCount = insertedStatuses.length || 0;
  }

  return { insertedCount, statusCount };
}

function dedupeById(arr, key) {
  const seen = new Set();
  return arr.filter(item => {
    const id = item[key];
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

module.exports = { processPayload };
