const Discord = require('discord.js');
const interactionCreate = require('./events/interactionCreate');
require('dotenv').config();

const client = new Discord.Client({
    intents: [Discord.GatewayIntentBits.Guilds]
});

client.commands = new Discord.Collection();
client.commands.set(require('./commands/github-commits').data.name, require('./commands/github-commits').execute)
client.commands.set(require('./commands/youtube-track').data.name, require('./commands/youtube-track').execute)

client.once(Discord.Events.ClientReady, client => {
    console.log(`Client ready as ${client.user.tag}`)
});

client.on(Discord.Events.InteractionCreate, interaction => {interactionCreate.handler(client,interaction)});

client.login(`${process.env.BOT_TOKEN}`);