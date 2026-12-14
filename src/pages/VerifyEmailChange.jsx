import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, LoaderCircle } from "lucide-react";
import { api } from "../services/api";

export default function VerifyEmailChange() {
  const [params] = useSearchParams();
  const [state, setState] = useState({ loading: true, success: false, message: "Verifying your email address..." });
  const verificationStarted = useRef(false);
  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;
    let active = true;
    const token = params.get("token");
    if (!token) { setState({ loading: false, success: false, message: "Verification token is missing." }); return; }
    api.verifyEmailChange(token).then(result => {
      if (active) setState({ loading: false, success: true, message: result.message || "Email address updated successfully." });
    }).catch(error => {
      if (active) setState({ loading: false, success: false, message: error.message || "Email verification failed." });
    });
    return () => { active = false; };
  }, [params]);
  return <main className="flex min-h-screen items-center justify-center bg-[#090B10] px-4 text-white"><section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11141B] p-8 text-center shadow-2xl">{state.loading ? <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-violet-400"/> : state.success ? <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400"/> : <XCircle className="mx-auto h-12 w-12 text-red-400"/>}<h1 className="mt-5 text-2xl font-semibold">{state.loading ? "Verifying Email" : state.success ? "Email Verified" : "Verification Failed"}</h1><p className="mt-3 text-sm leading-6 text-gray-400">{state.message}</p>{!state.loading && <a href="/dashboard" className="mt-7 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500">Continue to MultiStream</a>}</section></main>;
}
