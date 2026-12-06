import { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  LogOut,
  LockKeyhole,
  UserRound,
  Package,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useStore } from "../contexts/StoreContext";
import supabase from "../lib/supabase";
import { signInWithGoogle } from "../lib/googleAuth";
import { api, getError, money, dateLabel, type Order } from "../lib/types";
import { Eyebrow, Spinner, Breadcrumb } from "../components/UI";
export function Login() {
  const { session, authLoading } = useAuth();
  const [params] = useSearchParams();
  const admin = params.get("next") === "admin";
  const [signup, setSignup] = useState(false),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState("");
  if (authLoading) return <Spinner />;
  if (session) return <Navigate to={admin ? "/admin" : "/account"} replace />;
  return (
    <main className="auth-page">
      <div className="auth-card panel">
        <span className="round-icon">
          {admin ? <LockKeyhole size={24} /> : <UserRound size={24} />}
        </span>
        <Eyebrow>{admin ? "Owner access" : "Your fresh market"}</Eyebrow>
        <h1>
          {admin
            ? "Store Sign In"
            : signup
              ? "Create an Account"
              : "Welcome Back"}
        </h1>
        <p>
          {admin
            ? "Sign in with your authorised store owner account."
            : signup
              ? "Keep your market orders together in one place."
              : "Sign in to find your orders and fresh favourites."}
        </p>
        <form
          className="stack-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            const f = new FormData(e.currentTarget),
              email = String(f.get("email")),
              password = String(f.get("password"));
            try {
              const r = signup
                ? await supabase.auth.signUp({ email, password })
                : await supabase.auth.signInWithPassword({ email, password });
              if (r.error) throw r.error;
              if (signup && !r.data.session)
                setMsg(
                  "Check your email to confirm your account, then sign in.",
                );
            } catch (err) {
              setMsg(getError(err));
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Email address
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              minLength={6}
              required
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder="At least 6 characters"
            />
          </label>
          {msg && (
            <p className="info-box" role="status">
              {msg}
            </p>
          )}
          <button className="btn full" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create Account" : "Sign In"}
            <ArrowRight size={16} />
          </button>
        </form>
        <div className="or-divider">or</div>
        <button
          className="btn btn-outline full"
          onClick={() => {
            try {
              signInWithGoogle();
            } catch (e) {
              setMsg(getError(e));
            }
          }}
        >
          <span className="google-g">G</span>Continue with Google
        </button>
        {!admin && (
          <p className="auth-switch">
            {signup ? "Already have an account?" : "New to the market?"}{" "}
            <button
              onClick={() => {
                setSignup(!signup);
                setMsg("");
              }}
            >
              {signup ? "Sign in" : "Create an account"}
            </button>
          </p>
        )}
        <Link className="text-link" to="/shop">
          Continue shopping as a guest <ArrowRight size={14} />
        </Link>
      </div>
    </main>
  );
}
export function Account() {
  const { session, authLoading } = useAuth();
  const { notify } = useStore();
  const [orders, setOrders] = useState<Order[]>([]),
    [changePassword, setChangePassword] = useState(false),
    [savingPassword, setSavingPassword] = useState(false),
    [passwordMessage, setPasswordMessage] = useState(""),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    if (session)
      api<Order[]>("/api/orders", "GET", undefined, session.access_token)
        .then(setOrders)
        .catch((e) => setError(getError(e)))
        .finally(() => setLoading(false));
  }, [session]);
  if (authLoading) return <Spinner />;
  if (!session) return <Navigate to="/login" replace />;
  return (
    <main className="container page narrow">
      <Breadcrumb items={[{ name: "My account" }]} />
      <Eyebrow>Your market account</Eyebrow>
      <div className="section-heading">
        <h1>My Account</h1>
        <button
          className="text-link"
          onClick={async () => {
            const { error } = await supabase.auth.signOut();
            notify(error ? error.message : "You have signed out.");
          }}
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
      <p className="page-intro">Signed in as {session.user.email}</p>
      <section className="panel">
        <h2>Your orders</h2>
        {loading ? (
          <Spinner />
        ) : error ? (
          <p className="error-box">{error}</p>
        ) : orders.length ? (
          orders.map((o) => (
            <Link className="account-order" key={o.id} to={`/order/${o.id}`}>
              <Package size={20} />
              <span>
                <b>{o.order_number}</b>
                <small>
                  {dateLabel(o.created_at)} · {o.status}
                </small>
              </span>
              <strong>{money(o.total)}</strong>
              <ArrowRight size={15} />
            </Link>
          ))
        ) : (
          <div className="empty compact-empty">
            <Package size={30} strokeWidth={1.2} />
            <h3>Your first order awaits</h3>
            <p>Orders placed while signed in will appear here.</p>
            <Link className="btn" to="/shop">
              Explore the market
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
      <p className="form-note">
        Ordered as a guest? <Link to="/tracking">Track your order here.</Link>
      </p>
      <section className="panel account-security">
        <div className="section-heading">
          <h2>Account Security</h2>
          <button
            className="text-link"
            onClick={() => setChangePassword((v) => !v)}
          >
            {changePassword ? "Cancel" : "Change password"}
          </button>
        </div>
        {changePassword ? (
          <form
            className="stack-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fields = new FormData(form);
              const password = String(fields.get("password"));
              if (password !== fields.get("confirm")) {
                setPasswordMessage("The passwords do not match.");
                return;
              }
              setSavingPassword(true);
              setPasswordMessage("");
              try {
                const result = await supabase.auth.updateUser({ password });
                if (result.error) throw result.error;
                form.reset();
                setChangePassword(false);
                setPasswordMessage("Your password has been updated.");
              } catch (err) {
                setPasswordMessage(getError(err));
              } finally {
                setSavingPassword(false);
              }
            }}
          >
            <label>
              New password
              <input
                name="password"
                type="password"
                minLength={12}
                required
                autoComplete="new-password"
                placeholder="At least 12 characters"
              />
            </label>
            <label>
              Confirm new password
              <input
                name="confirm"
                type="password"
                required
                autoComplete="new-password"
              />
            </label>
            <button className="btn" disabled={savingPassword}>
              {savingPassword ? "Saving…" : "Update Password"}
            </button>
          </form>
        ) : (
          <p>Use a unique password to protect your market account.</p>
        )}
        {passwordMessage && (
          <p className="info-box" role="status">
            {passwordMessage}
          </p>
        )}
      </section>
    </main>
  );
}
