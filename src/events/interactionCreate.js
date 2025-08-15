const { Client, ChatInputCommandInteraction } = require('discord.js');

/**
 * 
 * @param {Client} client 
 * @param {ChatInputCommandInteraction} interaction 
 */
async function handler(client,interaction) {
    try {
        if(interaction.isChatInputCommand()) {
            if(client.commands.has(interaction.commandName))
                await client.commands.get(interaction.commandName)(interaction);
            else 
                await interaction.reply("This command was not found");
        }
        else {
            await interaction.reply({content: "This type of command is not supported yet"});
        }
    }
    catch(err) {
        console.error("something went wrong in interactionCreate.js")
        console.error(err);
    }
}

module.exports = {handler};