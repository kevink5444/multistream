
const {
    getForwarderStatuses,
    getActiveForwarders,
} = require("../services/streamForwarder");

/* =========================================================
   GET ALL FORWARDER STATUSES
   ========================================================= */

function getAllForwarderStatuses(req, res) {
    try {
        const currentUser = req.session?.user;

        if (!currentUser?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const isAdmin =
            String(currentUser.role || "").toLowerCase() === "admin";

        const allStatuses = getForwarderStatuses();
        const activeForwarderIds = new Set(
            getActiveForwarders()
        );

        /*
         * Admin dapat melihat semua forwarder.
         * Pengguna biasa hanya melihat forwarder miliknya.
         */
        const ownerStatuses = allStatuses.filter((forwarder) => {
            if (isAdmin) {
                return true;
            }

            return (
                forwarder.userId !== undefined &&
                forwarder.userId !== null &&
                String(forwarder.userId) ===
                    String(currentUser.id)
            );
        });

        /*
         * Hitung proses aktif berdasarkan data yang
         * boleh dilihat oleh pengguna tersebut.
         */
        const activeCount = ownerStatuses.filter((forwarder) => {
            if (!forwarder.streamId || !forwarder.destinationId) {
                return false;
            }

            const forwarderId =
                `${forwarder.streamId}_destination_${forwarder.destinationId}`;

            return activeForwarderIds.has(forwarderId);
        }).length;

        /*
         * Hanya kirim informasi yang dibutuhkan frontend.
         * Jangan kirim userId, URL RTMP, atau stream key.
         */
        const safeStatuses = ownerStatuses.map((forwarder) => ({
            streamId: forwarder.streamId,
            destinationId: forwarder.destinationId,
            platform: forwarder.platform,
            destinationName: forwarder.destinationName,

            status: forwarder.status,

            startedAt: forwarder.startedAt,
            connectedAt: forwarder.connectedAt,
            stoppedAt: forwarder.stoppedAt,
            updatedAt: forwarder.updatedAt,

            lastError: forwarder.lastError
                ? String(forwarder.lastError).replace(
                    /(?:rtmp|rtmps|srt|https?):\/\/[^\s"'<>]+/gi,
                    "[STREAM_URL_REDACTED]"
                )
                : null,

            exitCode: forwarder.exitCode,
            signal: forwarder.signal,

            retryAttempt: forwarder.retryAttempt,
            maxRetries: forwarder.maxRetries,
        }));

        return res.json({
            success: true,
            total: safeStatuses.length,
            active: activeCount,
            data: safeStatuses,
        });

    } catch (error) {
        console.error(
            "[Forwarder Controller] Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve forwarder statuses",
        });
    }
}

/* =========================================================
   EXPORT
   ========================================================= */

module.exports = {
    getAllForwarderStatuses,
};
