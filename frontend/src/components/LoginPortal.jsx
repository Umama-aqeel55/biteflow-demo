import { useState } from "react";
import { ChevronRight, KeyRound, Mail, Lock, User } from "lucide-react";
function BurgerBrandEmblem() {
  return <svg
    width="34"
    height="34"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
      {
    /* Top bun */
  }
      <path
    d="M5 17C5 10.6 10.5 7 18 7C25.5 7 31 10.6 31 17H5Z"
    fill="#E96B1B"
  />
      {
    /* Sesame seeds */
  }
      <ellipse cx="13" cy="11.5" rx="1.2" ry="0.7" transform="rotate(-15 13 11.5)" fill="#FEF9C3" />
      <ellipse cx="18" cy="10.2" rx="1.2" ry="0.7" fill="#FEF9C3" />
      <ellipse cx="23" cy="11.5" rx="1.2" ry="0.7" transform="rotate(15 23 11.5)" fill="#FEF9C3" />
      {
    /* Cheese / Lettuce wave */
  }
      <path
    d="M4.5 19.5C6.5 18 8.5 21 11 19.5C13.5 18 15.5 21 18 19.5C20.5 18 22.5 21 25 19.5C27.5 18 29.5 21 31.5 19.5"
    stroke="#F59E0B"
    strokeWidth="2.4"
    strokeLinecap="round"
  />
      {
    /* Patty */
  }
      <rect x="4.5" y="21.5" width="27" height="4.2" rx="2.1" fill="#C2410C" />
      {
    /* Bottom bun */
  }
      <path d="M6 27.5H30C30 29.4 28.4 31 26.5 31H9.5C7.6 31 6 29.4 6 27.5Z" fill="#E96B1B" />
    </svg>;
}
function LoginPortal({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("biteflow2026");
  const [role, setRole] = useState("Kitchen Manager");
  const [error, setError] = useState(null);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (mode === "signup" && fullName.trim().length < 2) {
      setError("Please enter your full name to create an account.");
      return;
    }
    setError(null);
    onLoginSuccess({
      name: mode === "signup" ? fullName.trim() : "Sumaiya (Admin)",
      email: email.trim(),
      role: mode === "signup" ? role : "Owner & Admin"
    });
  };
  const handleOneClickDemo = () => {
    onLoginSuccess({
      name: "Sumaiya (Admin)",
      email: "sumaiyahussain270@gmail.com",
      role: "Owner & Admin"
    });
  };
  return <div className="min-h-[calc(100vh-44px)] w-full relative overflow-hidden bg-login-theme-doodle flex items-center justify-center py-8 px-4 sm:px-8">
      {
    /* Main Content Container: Floating Pure White Card + Elevated Unboxed 3D Chef standing cleanly alongside */
  }
      <div className="relative z-20 w-full max-w-[1040px] mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-16">
        <div className="w-full max-w-[436px] shrink-0 rounded-[24px] bg-white px-7 py-8 sm:px-9 sm:py-10 shadow-[0_24px_60px_rgba(110,78,22,0.14)] border border-[#EADBC0] animate-tab-enter">
          {
    /* Brand Header */
  }
          <div className="flex items-center gap-2.5">
            <BurgerBrandEmblem />
            <span className="font-display text-[21px] font-extrabold tracking-tight text-[#1E1B18]">
              BiteFlow Burgers
            </span>
          </div>

          {
    /* Headline & Subtitle */
  }
          <h1 className="mt-6 font-display text-[32px] sm:text-[36px] font-extrabold tracking-tight text-[#1E1B18] leading-tight">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="mt-1.5 text-[14px] text-[#7A7267]">
            {mode === "login" ? "Manage your restaurant inventory and orders smarter" : "Set up your BiteFlow kitchen & manager account"}
          </p>

          {error && <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>}

          {showForgotHint && <div className="mt-4 rounded-xl bg-[#FEF9C3] border border-[#F59E0B]/35 px-3.5 py-2.5 text-xs text-[#574E42] flex items-center justify-between gap-2">
              <span>
                Demo access: <strong className="text-[#1E1B18]">sumaiyahussain270@gmail.com</strong> /{" "}
                <strong className="text-[#1E1B18]">biteflow2026</strong>
              </span>
              <button
    type="button"
    onClick={() => {
      setEmail("sumaiyahussain270@gmail.com");
      setPassword("biteflow2026");
      setShowForgotHint(false);
    }}
    className="font-bold text-[#B45309] hover:underline whitespace-nowrap cursor-pointer"
  >
                Auto-fill
              </button>
            </div>}

          {
    /* Form */
  }
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {mode === "signup" && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="staff-name" className="block text-[13px] font-semibold text-[#1E1B18] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
    id="staff-name"
    type="text"
    value={fullName}
    onChange={(e) => setFullName(e.target.value)}
    placeholder="e.g. Sana Malik"
    className="w-full rounded-xl border border-[#DFDBD2] bg-white pl-3.5 pr-9 py-2.5 text-sm text-[#1E1B18] placeholder:text-[#9A9389] focus:border-[#D99116] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60"
  />
                    <User
    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C8478]"
    aria-hidden="true"
  />
                  </div>
                </div>
                <div>
                  <label htmlFor="staff-role" className="block text-[13px] font-semibold text-[#1E1B18] mb-1.5">
                    Role
                  </label>
                  <select
    id="staff-role"
    value={role}
    onChange={(e) => setRole(e.target.value)}
    className="w-full rounded-xl border border-[#DFDBD2] bg-white px-3 py-2.5 text-sm text-[#1E1B18] focus:border-[#D99116] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60 cursor-pointer"
  >
                    <option value="Kitchen Manager">Kitchen Manager</option>
                    <option value="Shift Supervisor">Shift Supervisor</option>
                    <option value="Inventory & GRN Lead">Inventory &amp; GRN Lead</option>
                    <option value="POS Cashier">POS Cashier</option>
                  </select>
                </div>
              </div>}

            <div>
              <label htmlFor="portal-email" className="block text-[13px] font-semibold text-[#1E1B18] mb-1.5">
                Email
              </label>
              <div className="relative">
                <input
    id="portal-email"
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="Enter your email"
    className="w-full rounded-xl border border-[#DFDBD2] bg-white pl-3.5 pr-10 py-3 text-sm text-[#1E1B18] placeholder:text-[#9A9389] focus:border-[#D99116] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60"
  />
                <Mail
    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#7D756A]"
    aria-hidden="true"
  />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="portal-password" className="block text-[13px] font-semibold text-[#1E1B18]">
                  Password
                </label>
                {mode === "login" && <button
    type="button"
    onClick={() => setShowForgotHint((prev) => !prev)}
    className="text-xs font-medium text-[#7A7267] hover:text-[#1E1B18] transition-colors cursor-pointer"
  >
                    Forgot Password?
                  </button>}
              </div>
              <div className="relative">
                <input
    id="portal-password"
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="••••••••••"
    className="w-full rounded-xl border border-[#DFDBD2] bg-white pl-3.5 pr-10 py-3 text-sm text-[#1E1B18] placeholder:text-[#9A9389] focus:border-[#D99116] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60"
  />
                <Lock
    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#7D756A]"
    aria-hidden="true"
  />
              </div>
            </div>

            <button
    type="submit"
    className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D99116] px-5 py-3.5 text-[15px] font-bold text-white transition-all duration-200 hover:bg-[#C6810E] shadow-[0_6px_18px_rgba(217,145,22,0.28)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1B18]"
  >
              <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </form>

          {
    /* Toggle Sign Up / Sign In link matching reference */
  }
          <p className="mt-5 text-center text-[13px] text-[#4B453E]">
            {mode === "login" ? <>
                Don&apos;t have an account?{" "}
                <button
    type="button"
    onClick={() => {
      setMode("signup");
      setError(null);
    }}
    className="font-bold text-[#1E1B18] hover:text-[#B45309] transition-colors cursor-pointer"
  >
                  Create Account / Sign Up
                </button>
              </> : <>
                Already have an account?{" "}
                <button
    type="button"
    onClick={() => {
      setMode("login");
      setError(null);
    }}
    className="font-bold text-[#1E1B18] hover:text-[#B45309] transition-colors cursor-pointer"
  >
                  Sign In
                </button>
              </>}
          </p>

          {
    /* Subtle 1-Click Demo Admin Login */
  }
          <div className="mt-5 pt-4 border-t border-[#F1ECE1] flex items-center justify-center">
            <button
    type="button"
    onClick={handleOneClickDemo}
    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF9C3]/80 border border-[#F59E0B]/30 px-3.5 py-2 text-xs font-semibold text-[#1E1B18] transition-colors hover:bg-[#FDE047] cursor-pointer"
  >
              <KeyRound className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              <span>1-Click Demo Admin Login</span>
            </button>
          </div>
        </div>

        {
    /* Elevated Unboxed 3D Male Chef Mascot standing cleanly alongside the Login Card */
  }
        <div
    data-testid="login-chef-mascot"
    className="hidden md:flex pointer-events-none select-none shrink-0 items-center justify-center -mt-6 lg:-mt-10 -ml-2"
  >
          <img
    src="/assets/male-chef-mascot-transparent.webp?v=2"
    alt="Friendly full-body 3D stylized BiteFlow Male Chef standing in chef shoes welcoming you to the kitchen"
    width={397}
    height={760}
    loading="eager"
    decoding="sync"
    fetchPriority="high"
    referrerPolicy="no-referrer"
    className="h-[480px] lg:h-[545px] xl:h-[580px] w-auto object-contain"
    style={{
      filter: "drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 2px #ffffff) drop-shadow(0 18px 28px rgba(110,78,22,0.18))"
    }}
  />
        </div>
      </div>
    </div>;
}
export {
  LoginPortal
};
