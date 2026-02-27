const express = require('express');
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const SLACK_TOKEN = process.env.SLACK_TOKEN;

app.post('/slack/actions', async (req, res) => {
  const payload = JSON.parse(req.body.payload);
  const action = payload.actions[0];
  const [result, caseId, ...rest] = action.value.split('|');
  const store = rest[rest.length - 1];
  const date = result === 'ok' ? rest[0] : null;

  let replyText = '';
  if (result === 'ok') {
    replyText = `✅ ${date} OK で確認しました！`;
  } else {
    replyText = `❌ 全日程NGで確認しました。`;
  }

  // スレッドに返信
  await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SLACK_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      channel: payload.channel.id,
      thread_ts: payload.message.ts,
      text: replyText,
    }),
  });

  res.status(200).send('');
});

app.get('/', (req, res) => res.send('Gomesu Bot 稼働中！'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`サーバー起動: port ${PORT}`));
