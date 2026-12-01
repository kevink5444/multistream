import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { FaFacebook } from "react-icons/fa";

const API_URL = "http://localhost:5000";

function FacebookOAuthCallback() {
  const navigate = useNavigate();
  const location = useLocation();

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState(
    "Memverifikasi koneksi Facebook..."
  );

  useEffect(() => {
    let isMounted = true;

    const queryParams = new URLSearchParams(location.search);
    const queryStatus = queryParams.get("status");
    const queryMessage = queryParams.get("message");

    async function verifyConnection() {
      if (queryStatus === "error") {
        if (!isMounted) return;
        setStatus("error");
        setMessage(
          queryMessage ||
            "Koneksi Facebook gagal atau dibatalkan. Silakan coba kembali."
        );
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/oauth/facebook/status`,
          {
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!isMounted) return;

        if (result.success && result.connected) {
          setStatus("success");
          setMessage(
            result.account?.name
              ? `Akun Facebook (${result.account.name}) berhasil terhubung dengan MultiStream.`
              : "Akun Facebook berhasil terhubung dengan MultiStream."
          );

          setTimeout(() => {
            if (window.opener && !window.opener.closed) {
              window.opener.postMessage(
                {
                  type: "FACEBOOK_OAUTH_SUCCESS",
                },
                window.location.origin
              );
            }

            window.close();
          }, 2200);
        } else {
          setStatus("error");
          setMessage(
            "Koneksi Facebook belum berhasil. Silakan coba kembali."
          );
        }
      } catch (error) {
        console.error(
          "Facebook OAuth verification error:",
          error
        );

        if (!isMounted) return;

        setStatus("error");
        setMessage(
          "Terjadi kesalahan saat memverifikasi koneksi Facebook."
        );
      }
    }

    verifyConnection();

    return () => {
      isMounted = false;
    };
  }, [location.search]);

  const handleReturn = () => {
    if (window.opener && !window.opener.closed) {
      window.close();
      return;
    }

    navigate("/destinations");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090B10] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11141C] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
          <FaFacebook
            size={34}
            className="text-blue-500"
          />
        </div>

        {status === "loading" && (
          <>
            <Loader2
              size={36}
              className="mx-auto mb-4 animate-spin text-blue-500"
            />

            <h1 className="text-xl font-semibold">
              Connecting Facebook
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              {message}
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle2
              size={42}
              className="mx-auto mb-4 text-green-500"
            />

            <h1 className="text-xl font-semibold">
              Facebook Connected Successfully
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              {message}
            </p>

            <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
              <p className="text-sm text-green-400">
                Authentication completed successfully.
              </p>

              <p className="mt-1 text-xs text-gray-500">
                This tab will close automatically.
              </p>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle
              size={42}
              className="mx-auto mb-4 text-red-500"
            />

            <h1 className="text-xl font-semibold">
              Connection Failed
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              {message}
            </p>

            <button
              onClick={handleReturn}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium transition hover:bg-blue-700"
            >
              <ArrowLeft size={16} />
              Return to MultiStream
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default FacebookOAuthCallback;
