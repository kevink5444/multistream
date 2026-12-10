const { google } = require("googleapis");
const { loadTokens, saveTokens } = require("./tokenStorageService");

const getOAuthClient = () => {
    const { YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REDIRECT_URI } = process.env;
    if (!YOUTUBE_CLIENT_ID || !YOUTUBE_CLIENT_SECRET || !YOUTUBE_REDIRECT_URI) {
        throw new Error("YouTube OAuth configuration is incomplete.");
    }
    return new google.auth.OAuth2(YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REDIRECT_URI);
};

const normalizeUserId = (userId) => {
    if (userId === undefined || userId === null || String(userId).trim() === "") {
        throw new Error("Authenticated userId is required for YouTube Live operations.");
    }
    return String(userId);
};

const getAuthenticatedYouTube = (userId) => {
    const ownerId = normalizeUserId(userId);
    const tokens = loadTokens(ownerId);
    if (!tokens) throw new Error("YouTube account is not connected for this user. Please connect YouTube first.");

    const oauthClient = getOAuthClient();
    oauthClient.setCredentials(tokens);
    oauthClient.on("tokens", (newTokens) => {
        try {
            const latestTokens = loadTokens(ownerId) || {};
            saveTokens(ownerId, { ...latestTokens, ...newTokens });
        } catch (error) {
            console.error("[YouTube Live] Failed to persist refreshed OAuth tokens:", error.message);
        }
    });

    return google.youtube({ version: "v3", auth: oauthClient });
};

const createLiveBroadcast = async ({ userId, title = "MultiStreams Live", description = "", privacyStatus = "unlisted" } = {}) => {
    const youtube = getAuthenticatedYouTube(userId);
    const response = await youtube.liveBroadcasts.insert({
        part: ["snippet", "status", "contentDetails"],
        requestBody: {
            snippet: { title, description, scheduledStartTime: new Date().toISOString() },
            status: { privacyStatus, selfDeclaredMadeForKids: false },
            contentDetails: {
                enableAutoStart: true,
                enableAutoStop: false,
                enableDvr: true,
                enableEmbed: true,
                recordFromStart: true,
                monitorStream: { enableMonitorStream: false },
            },
        },
    });
    return response.data;
};

const createLiveStream = async ({ userId, title = "MultiStreams Encoder", resolution = "1080p", frameRate = "60fps" } = {}) => {
    const youtube = getAuthenticatedYouTube(userId);
    const response = await youtube.liveStreams.insert({
        part: ["snippet", "cdn", "contentDetails", "status"],
        requestBody: {
            snippet: { title },
            cdn: { ingestionType: "rtmp", resolution, frameRate },
            contentDetails: { isReusable: false },
        },
    });
    return response.data;
};

const verifyYouTubeConnection = async (userId) => {
    const youtube = getAuthenticatedYouTube(userId);
    const response = await youtube.channels.list({ part: ["snippet", "status"], mine: true });
    const channel = response.data.items?.[0];
    if (!channel) throw new Error("No YouTube channel found for this authenticated account.");
    return {
        success: true,
        connected: true,
        channel: { id: channel.id, title: channel.snippet?.title || null },
    };
};

const bindLiveBroadcast = async ({ userId, broadcastId, streamId } = {}) => {
    const youtube = getAuthenticatedYouTube(userId);
    const response = await youtube.liveBroadcasts.bind({
        id: broadcastId,
        part: ["snippet", "contentDetails", "status"],
        streamId,
    });
    return response.data;
};

const createYouTubeLiveConfiguration = async ({
    userId,
    title = "MultiStreams Live",
    description = "",
    privacyStatus = "unlisted",
    resolution = "1080p",
    frameRate = "60fps",
} = {}) => {
    normalizeUserId(userId);
    let broadcast = null;
    let stream = null;

    try {
        broadcast = await createLiveBroadcast({ userId, title, description, privacyStatus });
        if (!broadcast?.id) throw new Error("YouTube did not return a Broadcast ID.");

        stream = await createLiveStream({ userId, title: `${title} - Encoder`, resolution, frameRate });
        if (!stream?.id) throw new Error("YouTube did not return a Stream ID.");

        const boundBroadcast = await bindLiveBroadcast({ userId, broadcastId: broadcast.id, streamId: stream.id });
        const ingestionInfo = stream.cdn?.ingestionInfo || {};
        const streamKey = ingestionInfo.streamName;
        const ingestionAddress = ingestionInfo.ingestionAddress;
        if (!streamKey || !ingestionAddress) throw new Error("YouTube did not return a complete RTMP configuration.");

        return {
            success: true,
            broadcast: {
                id: broadcast.id,
                title: broadcast.snippet?.title || title,
                status: broadcast.status?.lifeCycleStatus || "created",
            },
            stream: {
                id: stream.id,
                title: stream.snippet?.title || `${title} - Encoder`,
                status: stream.status?.streamStatus || "created",
            },
            rtmp: {
                serverUrl: ingestionAddress,
                streamKey,
                backupServerUrl: ingestionInfo.backupIngestionAddress || null,
            },
            watchUrl: `https://www.youtube.com/watch?v=${broadcast.id}`,
            boundBroadcastId: boundBroadcast.id || broadcast.id,
            boundStreamId: stream.id,
        };
    } catch (error) {
        // Best-effort cleanup prevents orphaned YouTube resources when a later
        // creation/binding step fails. Cleanup errors never hide the root error.
        const youtube = (() => {
            try { return getAuthenticatedYouTube(userId); } catch { return null; }
        })();
        if (youtube && broadcast?.id) {
            try { await youtube.liveBroadcasts.delete({ id: broadcast.id }); }
            catch (cleanupError) { console.warn("[YouTube Live] Broadcast cleanup was unsuccessful:", cleanupError.message); }
        }
        if (youtube && stream?.id) {
            try { await youtube.liveStreams.delete({ id: stream.id }); }
            catch (cleanupError) { console.warn("[YouTube Live] Stream cleanup was unsuccessful:", cleanupError.message); }
        }
        console.error("[YouTube Live] Configuration creation failed:", error.message);
        throw error;
    }
};

module.exports = {
    getAuthenticatedYouTube,
    verifyYouTubeConnection,
    createLiveBroadcast,
    createLiveStream,
    bindLiveBroadcast,
    createYouTubeLiveConfiguration,
};
