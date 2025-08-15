require('dotenv').config();
const express = require('express');
const youtube = require('youtube-notification');
const mysql = require('./mysql/db');

async function getChannelIdByName(name) {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${encodeURIComponent(name)}&key=${process.env.YOUTUBE_API_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.items && data.items.length > 0) {
        return data.items[0].snippet.channelId; // Channel ID
    } else {
        return undefined;
    }
}

const app = express();
const port = process.env.PORT || 3000;

const CALLBACK_URL = process.env.CALLBACK_URL;

const notifier = new youtube({
    hubCallback: `${CALLBACK_URL}/youtube/notifications`,
});

app.use('/youtube/notifications', notifier.listener());

notifier.on('notified', async data => {
    try {
        console.log('📹 New Video Notification Received!');
        let [res] = await mysql.execute("SELECT webhook_url FROM youtube WHERE channel_id=?", [data.channel]);
        fetch(res[0].webhook_url, {
            method: 'post',
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify({
                content: `${data.channelName} just posted a new video! Make sure to check it out: ${data.link}`
            })
        })
    }
    catch (err) {
        console.error(err);
    }
});

app.post('/add/:channelname', async (req, res) => {
    try {
        const id = await getChannelIdByName(String(req.params.channelname));
        if (!id) {
            res.status(404).json({message: "Channel not found"});
            return;
        }
        notifier.subscribe(id);
        res.status(200).json({id});
    }
    catch (err) {
        res.status(500).json({message: "Internal server error"});
        console.error(err);
    }
})

mysql.execute("SELECT channel_id FROM youtube")
    .then(([rows]) => {
        for (let row of rows) {
            notifier.subscribe(row.channel_id);
        }
    })
    .catch(err => console.error("error while loading data from the database",err));

app.listen(port, () => {
    console.log(`Webhook listener active at ${CALLBACK_URL}/youtube/notifications:${port}`);
});

