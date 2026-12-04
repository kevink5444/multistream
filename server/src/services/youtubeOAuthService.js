const { google } = require("googleapis");

const getOAuthClient = () => {
    const clientId = process.env.YOUTUBE_CLIENT_ID;
    const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
    const redirectUri = process.env.YOUTUBE_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
        throw new Error("YouTube OAuth configuration is incomplete. Check YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, and YOUTUBE_REDIRECT_URI.");
    }

    return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
};

const generateAuthUrl = (state) => {
    if (!state) throw new Error("OAuth state is required.");

    return getOAuthClient().generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        include_granted_scopes: true,
        scope: ["https://www.googleapis.com/auth/youtube"],
        state,
    });
};

const exchangeCode = async (code) => {
    if (!code) throw new Error("YouTube authorization code is missing.");
    const { tokens } = await getOAuthClient().getToken(code);
    return tokens;
};

const getChannelInfo = async (tokens) => {
    if (!tokens || typeof tokens !== "object") {
        throw new Error("YouTube OAuth tokens are required to retrieve channel information.");
    }

    const client = getOAuthClient();
    client.setCredentials(tokens);
    const youtube = google.youtube({ version: "v3", auth: client });
    const response = await youtube.channels.list({
        part: ["snippet", "id"],
        mine: true,
    });

    const channel = response.data.items?.[0];
    if (!channel) throw new Error("No YouTube channel found for this authenticated account.");

    return {
        id: channel.id,
        title: channel.snippet?.title || null,
    };
};

module.exports = {
    generateAuthUrl,
    exchangeCode,
    getChannelInfo,
};
