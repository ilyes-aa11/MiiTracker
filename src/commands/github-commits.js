const {SlashCommandBuilder, InteractionContextType, PermissionFlagsBits, ChatInputCommandInteraction, MessageFlags} = require('discord.js');
const mysql = require('../mysql/db')

module.exports = {
    data: new SlashCommandBuilder()
    .setName("github-commits")
    .setDescription("Tracks a github repo and notifies whenever there is a new commit to it")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageWebhooks)
    .setContexts(InteractionContextType.Guild)
    .addStringOption(option =>
        option
        .setName("owner")
        .setDescription("The github profile name of the owner of the repository")
        .setRequired(true)
    )
    .addStringOption(option => 
        option
        .setName("repo")
        .setDescription("The name of the repository")
        .setRequired(true)
    ),

    /**
     * 
     * @param {ChatInputCommandInteraction} interaction 
     */
    async execute(interaction) {
        try {
            await interaction.deferReply();
            let owner = interaction.options.getString("owner");
            let repo = interaction.options.getString("repo");
            
            let res = await fetch(`https://api.github.com/users/${owner}`);
            if(!res.ok) {
                await interaction.editReply({
                    content: "Something went wrong while trying to request the github API; Make sure you provided an existing github user",
                    flags: MessageFlags.Ephemeral
                });
                throw new Error("github API error while checking existence of provided owner at github-commits.js");
            }
            if(res.status == 404) {
                await interaction.editReply(`User provided ${owner} does not exist`);
                return;
            }

            res = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
            if(!res.ok) {
                await interaction.editReply({
                    content: "Something went wrong while trying to request the github API; Make sure you provided an existing repository",
                    flags: MessageFlags.Ephemeral
                });
                throw new Error("github API error while checking existence of provided repo at github-commits.js");
            }
            if(res.status == 404) {
                await interaction.editReply(`Repo provided ${repo} does not exist under user ${owner}`);
                return;
            }
            await mysql.execute("INSERT INTO commits (user,repo) VALUES (?,?)",[owner,repo]);
            await interaction.editReply("Saved configurations successfully");
        }
        catch(err) {
            console.error(err);
            await interaction.editReply({
                content: "Something went wrong while trying to save your configurations",
                flags: MessageFlags.Ephemeral
            });
        }
        
    }
}