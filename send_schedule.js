const SLACK_TOKEN = 'xoxb-5159146686293-10589112567971-Gnm9FpNYEKYwnXoLFqEN4bqC';
const CHANNEL_ID = 'C07Q8RF5YN5'; // ゴメス連絡チャンネル
const GOMESU_USER_ID = 'U08BECRAKDM';

// 案件リスト（ここを毎回編集する）
const cases = [
  {
    id: 'case_1',
    store: 'ピーアーク（未定）',
    dates: ['4/21(火)', '4/23(木)'],
    type: '空きスケジュール確認', // '空きスケジュール確認' or '来店案件'
  },
  {
    id: 'case_2',
    store: 'ピーアーク（草加）',
    dates: ['4/26(日)'],
    type: '来店案件',
  },
];

async function sendScheduleCheck() {
  for (const c of cases) {
    const dateButtons = c.dates.map(date => ({
      type: 'button',
      text: { type: 'plain_text', text: `✅ ${date} OK` },
      style: 'primary',
      action_id: `ok_${c.id}_${date}`,
      value: `ok|${c.id}|${date}|${c.store}`,
    }));

    const blocks = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `<@${GOMESU_USER_ID}> お疲れ様です！\n【${c.type}】\n・店舗：${c.store}\n・日時：${c.dates.join('・')}\n\n空いている日程を押してください👇`,
        },
      },
      {
        type: 'actions',
        elements: [
          ...dateButtons,
          {
            type: 'button',
            text: { type: 'plain_text', text: '❌ 全日程NG' },
            style: 'danger',
            action_id: `ng_${c.id}`,
            value: `ng|${c.id}|${c.store}`,
          },
        ],
      },
    ];

    const res = await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SLACK_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        channel: CHANNEL_ID,
        blocks,
        text: `【${c.type}】${c.store} ${c.dates.join('・')}`,
      }),
    });

    const json = await res.json();
    if (json.ok) {
      console.log(`✅ 送信成功: ${c.store}`);
    } else {
      console.error(`❌ 送信失敗: ${c.store}`, json.error);
    }
  }
}

sendScheduleCheck();
