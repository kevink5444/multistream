/* =========================================================
   FACEBOOK OAUTH SERVICE
   ========================================================= */

const GRAPH_API_VERSION =
  process.env.META_GRAPH_API_VERSION || "v27.0";

const FACEBOOK_APP_ID =
  process.env.FACEBOOK_APP_ID;

const FACEBOOK_APP_SECRET =
  process.env.FACEBOOK_APP_SECRET;

const FACEBOOK_REDIRECT_URI =
  process.env.FACEBOOK_REDIRECT_URI;

const FACEBOOK_LOGIN_CONFIG_ID =
  process.env.FACEBOOK_LOGIN_CONFIG_ID;

/* =========================================================
   VALIDATE CONFIGURATION
   ========================================================= */

/* =========================================================
   VALIDATE CONFIGURATION
   ========================================================= */

const validateConfiguration = () => {
  if (!FACEBOOK_APP_ID) {
    throw new Error(
      "FACEBOOK_APP_ID is missing."
    );
  }

  if (!FACEBOOK_APP_SECRET) {
    throw new Error(
      "FACEBOOK_APP_SECRET is missing."
    );
  }

  if (!FACEBOOK_REDIRECT_URI) {
    throw new Error(
      "FACEBOOK_REDIRECT_URI is missing."
    );
  }

  if (!FACEBOOK_LOGIN_CONFIG_ID) {
    throw new Error(
      "FACEBOOK_LOGIN_CONFIG_ID is missing."
    );
  }
};

/* =========================================================
   GENERATE FACEBOOK AUTHORIZATION URL
   ========================================================= */

const DEFAULT_FACEBOOK_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "publish_video",
];

const getFacebookScopes = () => {
  const configured = String(
    process.env.FACEBOOK_OAUTH_SCOPES || ""
  )
    .split(",")
    .map((scope) => scope.trim())
    .filter(Boolean);

  return configured.length > 0
    ? configured
    : DEFAULT_FACEBOOK_SCOPES;
};

/* =========================================================
   GENERATE FACEBOOK AUTHORIZATION URL
   FACEBOOK LOGIN FOR BUSINESS
   ========================================================= */

const generateAuthUrl = (state) => {
  validateConfiguration();

  if (!state) {
    throw new Error(
      "Facebook OAuth state is missing."
    );
  }

  const params = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,

    redirect_uri: FACEBOOK_REDIRECT_URI,

    response_type: "code",

    state,

    config_id: FACEBOOK_LOGIN_CONFIG_ID,
  });

  const authUrl =
    `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth?` +
    params.toString();

  console.log(
    "================================"
  );

  console.log(
    "[Facebook OAuth] App ID:",
    FACEBOOK_APP_ID
  );

  console.log(
    "[Facebook OAuth] Configuration ID:",
    FACEBOOK_LOGIN_CONFIG_ID
  );

  console.log(
    "[Facebook OAuth] Redirect URI:",
    FACEBOOK_REDIRECT_URI
  );

  console.log(
    "[Facebook OAuth] OAuth Flow:",
    "Facebook Login for Business"
  );

  console.log(
    "[Facebook OAuth] Generated OAuth URL with config_id."
  );

  console.log(
    "================================"
  );

  return authUrl;
};

/* =========================================================
   FACEBOOK GRAPH API REQUEST
   ========================================================= */

const graphRequest = async (
  endpoint,
  accessToken,
  options = {}
) => {
  const url = new URL(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${endpoint}`
  );

  url.searchParams.set(
    "access_token",
    accessToken
  );

  if (options.params) {
    Object.entries(options.params).forEach(
      ([key, value]) => {
        url.searchParams.set(
          key,
          value
        );
      }
    );
  }

  const response = await fetch(
    url.toString(),
    {
      method: options.method || "GET",
      headers: options.body
        ? {
            "Content-Type": "application/x-www-form-urlencoded",
          }
        : {},
      body: options.body
        ? (() => {
            const formParams = new URLSearchParams();

            Object.entries(options.body).forEach(([key, value]) => {
              if (value !== undefined && value !== null) {
                formParams.set(key, String(value));
              }
            });

            return formParams.toString();
          })()
        : undefined,
    }
  );

  const result = await response.json();

  if (!response.ok || result.error) {
    throw new Error(
      result.error?.message ||
      "Facebook Graph API request failed."
    );
  }

  return result;
};

/* =========================================================
   EXCHANGE AUTHORIZATION CODE
   ========================================================= */

const exchangeCode = async (code) => {
  validateConfiguration();

  const params = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,
    client_secret: FACEBOOK_APP_SECRET,
    redirect_uri: FACEBOOK_REDIRECT_URI,
    code,
  });

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token?${params.toString()}`
  );

  const result = await response.json();

  if (!response.ok || result.error) {
    throw new Error(
      result.error?.message ||
      "Failed to exchange Facebook authorization code."
    );
  }

  return result;
};

/* =========================================================
   EXCHANGE SHORT-LIVED TOKEN
   INTO LONG-LIVED TOKEN
   ========================================================= */

const exchangeLongLivedToken = async (
  shortLivedToken
) => {
  validateConfiguration();

  const params = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: FACEBOOK_APP_ID,
    client_secret: FACEBOOK_APP_SECRET,
    fb_exchange_token: shortLivedToken,
  });

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/oauth/access_token?${params.toString()}`
  );

  const result = await response.json();

  if (!response.ok || result.error) {
    throw new Error(
      result.error?.message ||
      "Failed to exchange long-lived Facebook token."
    );
  }

  return result;
};

/* =========================================================
   GET FACEBOOK USER PROFILE
   ========================================================= */

const getUserInfo = async (accessToken) => {
  return graphRequest(
    "me",
    accessToken,
    {
      params: {
        fields: "id,name",
      },
    }
  );
};

/* =========================================================
   GET FACEBOOK PAGES
   ========================================================= */

const getFacebookPages = async (
  accessToken
) => {
  return graphRequest(
    "me/accounts",
    accessToken,
    {
      params: {
        fields:
          "id,name,access_token,tasks",
        limit: "100",
      },
    }
  );
};

/* =========================================================
   SPLIT FACEBOOK RTMP URL INTO SERVER URL & STREAM KEY
   ========================================================= */

const splitRtmpStreamUrl = (fullStreamUrl) => {
  const cleanUrl = String(fullStreamUrl || "").trim();

  if (!cleanUrl) {
    throw new Error("Facebook Live stream URL is missing.");
  }

  let parsed;

  try {
    parsed = new URL(cleanUrl);
  } catch {
    throw new Error("Facebook returned an invalid stream URL.");
  }

  const pathSegments = parsed.pathname
    .split("/")
    .filter(Boolean);

  if (pathSegments.length < 2) {
    throw new Error(
      "Facebook stream URL format could not be split into server URL and stream key."
    );
  }

  const keySegment = decodeURIComponent(pathSegments.pop());
  const serverPath = `/${pathSegments.join("/")}`;
  const serverUrl = `${parsed.protocol}//${parsed.host}${serverPath}`;
  const streamKey = `${keySegment}${parsed.search || ""}`;

  return {
    serverUrl,
    streamKey,
    fullStreamUrl: cleanUrl,
  };
};

/* =========================================================
   CREATE FACEBOOK LIVE VIDEO
   ========================================================= */

const createLiveVideo = async ({
  targetType = "page",
  pageId = null,
  accessToken,
  title = "MultiStreams Live",
  description = "",
  status = "LIVE_NOW",
}) => {
  if (!accessToken) {
    throw new Error("Facebook access token is missing.");
  }

  const normalizedTarget =
    String(targetType || "page").toLowerCase().trim();

  if (normalizedTarget === "page" && !pageId) {
    throw new Error("Facebook Page ID is required.");
  }

  const allowedStatuses = ["LIVE_NOW", "UNPUBLISHED"];
  const normalizedStatus = allowedStatuses.includes(
    String(status || "").toUpperCase().trim()
  )
    ? String(status).toUpperCase().trim()
    : "LIVE_NOW";

  const endpoint =
    normalizedTarget === "profile"
      ? "me/live_videos"
      : `${encodeURIComponent(String(pageId))}/live_videos`;

  const body = {
    status: normalizedStatus,
    title: String(title || "MultiStreams Live").trim(),
  };

  if (typeof description === "string" && description.trim()) {
    body.description = description.trim();
  }

  const created = await graphRequest(
    endpoint,
    accessToken,
    {
      method: "POST",
      params: {
        fields:
          "id,title,description,status,stream_url,secure_stream_url,permalink_url",
      },
      body,
    }
  );

  let details = created;

  if (!details.secure_stream_url && !details.stream_url && details.id) {
    details = await graphRequest(
      String(details.id),
      accessToken,
      {
        params: {
          fields:
            "id,title,description,status,stream_url,secure_stream_url,permalink_url",
        },
      }
    );
  }

  const preferredStreamUrl =
    details.secure_stream_url || details.stream_url;

  if (!preferredStreamUrl) {
    throw new Error(
      "Facebook Live Video was created, but no RTMP stream URL was returned."
    );
  }
const rtmp = splitRtmpStreamUrl(preferredStreamUrl);

// Safe diagnostics: never log the RTMP URL, stream key, or access token.
try {
  const parsedRtmpUrl = new URL(rtmp.fullStreamUrl);
  console.info("[Facebook Live RTMP] Stream endpoint prepared", {
    sourceField: details.secure_stream_url ? "secure_stream_url" : "stream_url",
    protocol: parsedRtmpUrl.protocol,
    hostname: parsedRtmpUrl.hostname,
    port: parsedRtmpUrl.port || (parsedRtmpUrl.protocol === "rtmps:" ? "443" : "1935"),
    pathSegments: parsedRtmpUrl.pathname.split("/").filter(Boolean).length,
    queryParameterNames: [...new URLSearchParams(parsedRtmpUrl.search).keys()],
    streamKeyLength: rtmp.streamKey.split("?")[0].length,
  });
} catch (diagnosticError) {
  console.warn("[Facebook Live RTMP] Endpoint diagnostics unavailable.");
}

const liveProducerUrl = "https://www.facebook.com/live/producer";

return {
    liveVideo: {
      id: details.id,
      title: details.title || body.title,
      description: details.description || body.description || "",
      status: details.status || normalizedStatus,
      permalinkUrl: details.permalink_url
        ? details.permalink_url.startsWith("http")
          ? details.permalink_url
          : `https://www.facebook.com${details.permalink_url}`
        : null,
      liveProducerUrl,
    },
    rtmp,
  };
};

/* =========================================================
   EXPORT SERVICE
   ========================================================= */

module.exports = {
  generateAuthUrl,
  exchangeCode,
  exchangeLongLivedToken,
  getUserInfo,
  getFacebookPages,
  createLiveVideo,
  splitRtmpStreamUrl,
};