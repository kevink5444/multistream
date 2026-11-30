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
};

/* =========================================================
   GENERATE FACEBOOK AUTHORIZATION URL
   ========================================================= */

const generateAuthUrl = (state) => {
  validateConfiguration();

  const params = new URLSearchParams({
    client_id: FACEBOOK_APP_ID,
    redirect_uri: FACEBOOK_REDIRECT_URI,
    response_type: "code",
    state,
    scope: [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
    ].join(","),
  });

  return (
    `https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth?` +
    params.toString()
  );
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
      headers: {
        "Content-Type":
          "application/json",
      },
      body: options.body
        ? JSON.stringify(options.body)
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
   EXPORT SERVICE
   ========================================================= */

module.exports = {
  generateAuthUrl,
  exchangeCode,
  exchangeLongLivedToken,
  getUserInfo,
  getFacebookPages,
};