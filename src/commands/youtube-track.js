const {SlashCommandBuilder, ChatInputCommandInteraction , ChannelType, PermissionFlagsBits, InteractionContextType} = require('discord.js');
const mysql = require('../mysql/db');
const {config} = require('dotenv');
config();

module.exports = {
    data: new SlashCommandBuilder()
    .setName("youtube-track")
    .setDescription("Tracks a youtube channel and notifies whenever there is a new upload")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageWebhooks)
    .setContexts(InteractionContextType.Guild)
    .addStringOption(option => 
        option
        .setName("channelname")
        .setDescription("The name of the channel you want to track")
        .setRequired(true)
    )
    .addChannelOption(option =>
        option
        .setName("textchannel")
        .setDescription("The text channel that you want the webhook to send updates to")
        .setRequired(true)
        .addChannelTypes(ChannelType.GuildText)
    ),

    /**
     * 
     * @param {ChatInputCommandInteraction} interaction 
     */
    async execute(interaction) {
        try {
            await interaction.deferReply();
            let channelName = interaction.options.getString("channelname");
            let textChannel = interaction.options.getChannel("textchannel");
            let response = await fetch(`${process.env.CALLBACK_URL}/add/${channelName}`, {
                method: 'post'
            });
            let data = await response.json();
            if(response.status == 200) {
                let webhook = await textChannel.createWebhook({
                    name: channelName,
                    avatar: "https://clipart-library.com/new_gallery/166-1662106_youtube-play-buttonsvg-youtube-icon-2018-png.png",
                });

                mysql.execute("INSERT INTO youtube (channel_id,channel_name,webhook_url) VALUES (?,?,?)",[data.id,channelName,webhook.url]);
                await interaction.editReply("Channel is now being tracked");
            }

            else if(response.status == 404) {
                await interaction.editReply("No channel was found for that provided name");
            }

            else {
                await interaction.editReply("Internal server error try again later");
            }
        }
        catch(err) {
            console.log(err);
            await interaction.editReply("Oops something went wrong please try again later");
        }
    }
}