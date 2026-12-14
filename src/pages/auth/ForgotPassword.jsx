import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, signOut } from "firebase/auth";

import { app } from "../../firebase/firebase.config";
import api from "../../services/api";

const auth = getAuth(app);

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/40";

const ForgotPassword = () => {
  const [step, setStep] = useState("phone"); // phone → otp → password
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const confirmation = useRef(null);
  const verifier = useRef(null);
  const navigate = useNavigate();

  const clearRecaptcha = () => {
    verifier.current?.clear();
    verifier.current = null;
  };

  useEffect(() => clearRecaptcha, []);

  const run = async (e, task) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await task();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    const local = phone.replace(/[\s-]/g, "").replace(/^\+?88/, "");
    if (!/^01[3-9]\d{8}$/.test(local)) throw new Error("সঠিক মোবাইল নাম্বার দিন");

    await api.post("/auth/check-phone", { phone: local });

    clearRecaptcha();
    const holder = document.getElementById("recaptcha-container");
    holder.innerHTML = "<div></div>";
    verifier.current = new RecaptchaVerifier(auth, holder.firstChild, { size: "invisible" });
    confirmation.current = await signInWithPhoneNumber(auth, `+88${local}`, verifier.current);
    setStep("otp");
  };

  const verifyOtp = async () => {
    await confirmation.current.confirm(otp.trim());
    setStep("password");
  };

  const resetPassword = async () => {
    const idToken = await auth.currentUser.getIdToken();
    await api.post("/auth/reset-password-phone", { idToken, password });
    await signOut(auth);
    navigate("/login", { replace: true });
  };

  const steps = {
    phone: { submit: sendOtp, value: phone, set: setPhone, type: "tel", hint: "মোবাইল নাম্বার (01XXXXXXXXX)", button: "OTP পাঠান" },
    otp: { submit: verifyOtp, value: otp, set: setOtp, type: "text", hint: "৬ সংখ্যার OTP", button: "OTP যাচাই করুন" },
    password: { submit: resetPassword, value: password, set: setPassword, type: "password", hint: "নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)", button: "পাসওয়ার্ড পরিবর্তন করুন" },
  };
  const current = steps[step];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020817] px-4 text-white">
      <form
        onSubmit={(e) => run(e, current.submit)}
        className="w-full max-w-sm space-y-4 rounded-3xl border border-white/10 bg-[#081827] p-6"
      >
        <h1 className="text-center text-2xl font-black">Forgot Password</h1>

        <input
          key={step}
          type={current.type}
          value={current.value}
          onChange={(e) => current.set(e.target.value)}
          placeholder={current.hint}
          minLength={step === "password" ? 6 : undefined}
          required
          autoFocus
          className={inputClass}
        />

        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-sm font-bold disabled:opacity-60"
        >
          {loading ? "অপেক্ষা করুন..." : current.button}
        </button>

        {step === "otp" && (
          <button type="button" onClick={() => { setOtp(""); setError(""); setStep("phone"); }} className="w-full text-xs text-slate-400">
            নাম্বার বদলান / আবার OTP পাঠান
          </button>
        )}

        <Link to="/login" className="block text-center text-xs text-cyan-400">Login-এ ফিরে যান</Link>
        <div id="recaptcha-container" />
      </form>
    </div>
  );
};

export default ForgotPassword;
