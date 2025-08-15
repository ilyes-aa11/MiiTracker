const {SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, InteractionContextType} = require('discord.js');
const mysql = require('../mysql/db')

module.exports = {
    data: new SlashCommandBuilder()
    .setName("github-commits-list")
    .setDescription("Lists all repositories which commits are currently being tracked")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageWebhooks)
    .setContexts(InteractionContextType.Guild),

    /**
     * 
     * @param {ChatInputCommandInteraction} interaction 
     */
    async execute(interaction) {
        try {
            await interaction.deferReply();
            let [res] = await mysql.execute("SELECT * FROM commits");
            let reply = "I am currently tracking:";
            for(row of res) {
                let owner = String(row.user);
                let repo = String(row.repo);
                reply += `\nhttps://github.com/${owner}/${repo}/commits`;
            }
            await interaction.editReply(reply);
        }
        catch(err) {
            console.error(err);
            interaction.editReply("Something went wrong while trying to retrieve the data try again later");
        }
    }
}