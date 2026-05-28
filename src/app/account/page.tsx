"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usersApi, ordersApi, authApi } from "@/lib/api";
import type { User, Order } from "@/lib/api";

const sidebarLinks = [
  { label: "Orders", active: true },
  { label: "Profile Settings", active: false },
  { label: "Payment Methods", active: false },
  { label: "Addresses", active: false },
];

export default function AccountPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Orders");
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(() => {
    if (typeof window === "undefined") {
      return true;
    }

    return Boolean(
      window.localStorage.getItem("auth_token") &&
      window.localStorage.getItem("user_id")
    );
  });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", phone: "", address: "" });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ email: "", password: "", firstName: "", lastName: "" });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return Boolean(
      window.localStorage.getItem("auth_token") &&
      window.localStorage.getItem("user_id")
    );
  });
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState<string | null>(null);
  const [sessionExpired] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return new URLSearchParams(window.location.search).get("session_expired") === "true";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("session_expired") === "true") {
        urlParams.delete("session_expired");
        const nextQuery = urlParams.toString();
        const nextUrl = nextQuery
          ? `${window.location.pathname}?${nextQuery}`
          : window.location.pathname;
        window.history.replaceState({}, document.title, nextUrl);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const userId = window.localStorage.getItem("user_id");

    if (!isAuthenticated || !userId) {
      return;
    }

    async function fetchData() {
      try {
        const [userData, userOrders] = await Promise.all([
          usersApi.getUser(Number(userId!)),
          ordersApi.getUserOrders(Number(userId!)),
        ]);
        setUser(userData);
        setOrders(userOrders);
        setEditForm({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          phone: userData.phone || "",
          address: userData.address || "",
        });
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [isAuthenticated]);

  const handleLogin = async () => {
    setAuthError(null);
    if (!loginForm.email || !loginForm.password) {
      setAuthError("Email and password are required.");
      return;
    }
    try {
      const response = await authApi.login(loginForm);
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", response.token);
        localStorage.setItem("user_id", response.id.toString());
      }
      setIsAuthenticated(true);
      router.push("/");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed.");
    }
  };

  const handleRegister = async () => {
    setAuthError(null);
    if (!registerForm.firstName || !registerForm.lastName || !registerForm.email || !registerForm.password) {
      setAuthError("All fields are required.");
      return;
    }
    try {
      const response = await usersApi.createUser(registerForm);
      if (typeof window !== "undefined") {
        localStorage.setItem("user_id", response.id.toString());
      }
      setAuthMode("login");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Registration failed.");
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    setAuthError(null);
    if (!editForm.firstName || !editForm.lastName || !editForm.phone || !editForm.address) {
      setAuthError("All fields are required for updating profile.");
      return;
    }
    try {
      const updated = await usersApi.updateUser(user.id, editForm);
      setUser(updated);
      setEditing(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("cart_id");
    }
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg pt-24 pb-20">
        <div className="w-12 h-12 border-4 border-border border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg py-24 px-6">
        <div className="max-w-md w-full">
          {sessionExpired && (
            <div className="mb-8 p-6 bg-warning/10 border border-warning/20 rounded-2xl flex flex-col items-center justify-center text-center premium-shadow">
              <div className="w-12 h-12 rounded-full bg-warning/20 text-warning flex items-center justify-center mb-3">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-fg mb-1">Session Expired</h3>
              <p className="text-sm font-medium text-muted">Your session has timed out for your security. Please log in again to continue.</p>
            </div>
          )}

          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight text-fg mb-3">
              {authMode === "login" ? "Welcome Back" : "Join Us"}
            </h1>
            <p className="text-muted font-medium">
              {authMode === "login" ? "Sign in to your account" : "Create your account to continue"}
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger font-medium text-sm text-center">
              {authError}
            </div>
          )}

          <div className="p-8 bg-surface border border-border rounded-3xl premium-shadow flex flex-col gap-5">
            {authMode === "login" ? (
              <>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-fg uppercase tracking-wide">Email</label>
                  <input
                    type="email"
                    className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                    placeholder="you@example.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-fg uppercase tracking-wide">Password</label>
                  <input
                    type="password"
                    className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                  />
                </div>
                <button
                  onClick={handleLogin}
                  className="w-full mt-2 inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-base bg-accent text-white shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1 transition-all duration-300"
                >
                  Sign In
                </button>
                <div className="text-center mt-4">
                  <p className="text-muted font-medium">
                    Don&apos;t have an account?{" "}
                    <button
                      onClick={() => setAuthMode("register")}
                      className="text-accent hover:text-fg font-bold transition-colors"
                    >
                      Sign up
                    </button>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-fg uppercase tracking-wide">First Name</label>
                    <input
                      type="text"
                      className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                      placeholder="Jane"
                      value={registerForm.firstName}
                      onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                      onKeyDown={(e) => { if (e.key === "Enter") handleRegister(); }}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-fg uppercase tracking-wide">Last Name</label>
                    <input
                      type="text"
                      className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                      placeholder="Doe"
                      value={registerForm.lastName}
                      onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                      onKeyDown={(e) => { if (e.key === "Enter") handleRegister(); }}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-fg uppercase tracking-wide">Email</label>
                  <input
                    type="email"
                    className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                    placeholder="you@example.com"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    onKeyDown={(e) => { if (e.key === "Enter") handleRegister(); }}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-fg uppercase tracking-wide">Password</label>
                  <input
                    type="password"
                    className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                    placeholder="••••••••"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    onKeyDown={(e) => { if (e.key === "Enter") handleRegister(); }}
                  />
                </div>
                <button
                  onClick={handleRegister}
                  className="w-full mt-2 inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-base bg-accent text-white shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1 transition-all duration-300"
                >
                  Create Account
                </button>
                <div className="text-center mt-4">
                  <p className="text-muted font-medium">
                    Already have an account?{" "}
                    <button
                      onClick={() => setAuthMode("login")}
                      className="text-accent hover:text-fg font-bold transition-colors"
                    >
                      Sign in
                    </button>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const getStatusClass = (status: string) => {
    const lower = status.toLowerCase();
    if (lower === "delivered") return "delivered";
    if (lower === "shipped") return "shipped";
    return "pending";
  };

  return (
    <div className="bg-bg min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-4xl font-bold mb-10 text-fg tracking-tight">My Account</h1>
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12">
          {/* Sidebar */}
          <aside className="flex flex-col gap-2">
            {sidebarLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => setActiveTab(link.label)}
                className={`px-5 py-4 rounded-xl text-sm font-bold uppercase tracking-wide text-left transition-all duration-300 ${
                  activeTab === link.label
                    ? "bg-surface shadow-sm text-accent"
                    : "text-muted hover:bg-surface/50 hover:text-fg"
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="mt-8 pt-8 border-t border-border">
              <button
                onClick={handleSignOut}
                className="w-full px-5 py-4 rounded-xl text-sm font-bold uppercase tracking-wide text-left text-danger hover:bg-danger/10 transition-all duration-300"
              >
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            {/* Orders Section */}
            {activeTab === "Orders" && (
              <div className="animate-in fade-in duration-300">
                <h3 className="text-2xl font-bold mb-6 text-fg">Order History</h3>
                {orders.length === 0 ? (
                  <div className="text-center py-16 bg-surface border border-border rounded-3xl">
                    <p className="text-muted font-medium text-lg">You have no orders yet.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden bg-surface border border-border rounded-3xl premium-shadow">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-bg/50">
                          <th className="text-left px-6 py-5 text-xs font-bold text-fg uppercase tracking-wider">Order ID</th>
                          <th className="text-left px-6 py-5 text-xs font-bold text-fg uppercase tracking-wider">Date</th>
                          <th className="text-left px-6 py-5 text-xs font-bold text-fg uppercase tracking-wider">Total</th>
                          <th className="text-left px-6 py-5 text-xs font-bold text-fg uppercase tracking-wider">Status</th>
                          <th className="text-left px-6 py-5 text-xs font-bold text-fg uppercase tracking-wider">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => {
                          const statusClass = getStatusClass(order.orderStatus);
                          return (
                            <tr key={order.id} className="border-b border-border last:border-b-0 hover:bg-bg/30 transition-colors">
                              <td className="px-6 py-5 text-sm font-medium">#{order.id}</td>
                              <td className="px-6 py-5 text-sm text-muted font-medium">
                                {new Date(order.orderDate).toLocaleDateString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </td>
                              <td className="px-6 py-5 text-sm font-bold">
                                ${order.orderTotalAmount?.toFixed(2)}
                              </td>
                              <td className="px-6 py-5">
                                <span
                                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                                    statusClass === "delivered"
                                      ? "bg-success/10 text-success"
                                      : statusClass === "shipped"
                                      ? "bg-accent/10 text-accent"
                                      : "bg-warning/10 text-warning"
                                  }`}
                                >
                                  {order.orderStatus}
                                </span>
                              </td>
                              <td className="px-6 py-5">
                                <Link
                                  href={`/orders/${order.id}`}
                                  className="text-sm font-bold text-accent hover:text-fg transition-colors"
                                >
                                  View Details
                                </Link>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Profile Settings Section */}
            {activeTab === "Profile Settings" && (
              <div className="animate-in fade-in duration-300">
                <h3 className="text-2xl font-bold mb-6 text-fg">Profile Settings</h3>
                <div className="p-8 bg-surface border border-border rounded-3xl flex flex-col md:flex-row items-center gap-8 mb-10 premium-shadow">
                  <div className="w-24 h-24 rounded-full bg-accent flex items-center justify-center font-bold text-3xl text-white shadow-inner">
                    {user?.firstName?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div className="text-center md:text-left flex-1">
                    <h2 className="text-3xl font-bold text-fg mb-1">{user ? `${user.firstName} ${user.lastName}` : "User"}</h2>
                    <p className="text-muted font-medium text-lg">{user?.email}</p>
                    {user?.phone && <p className="text-muted font-medium text-base mt-1">{user.phone}</p>}
                  </div>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="px-6 py-3 rounded-full text-sm font-bold uppercase tracking-wide bg-bg text-fg border border-border hover:border-accent hover:text-accent transition-all duration-300"
                  >
                    {editing ? "Cancel" : "Edit Profile"}
                  </button>
                </div>

                {editing && (
                  <div className="p-8 bg-surface border border-border rounded-3xl mb-10 flex flex-col gap-6 premium-shadow">
                    <h4 className="text-xl font-bold text-fg mb-2">Update Information</h4>
                    {authError && (
                      <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger font-medium text-sm text-center">
                        {authError}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-fg uppercase tracking-wide">First Name</label>
                        <input
                          type="text"
                          className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                          value={editForm.firstName}
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-bold text-fg uppercase tracking-wide">Last Name</label>
                        <input
                          type="text"
                          className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                          value={editForm.lastName}
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-fg uppercase tracking-wide">Phone</label>
                      <input
                        type="text"
                        className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="mt-4">
                      <button
                        onClick={handleUpdateProfile}
                        className="inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-base bg-accent text-white shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1 transition-all duration-300"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Addresses Section */}
            {activeTab === "Addresses" && (
              <div className="animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-fg">Saved Addresses</h3>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="px-6 py-3 rounded-full text-sm font-bold uppercase tracking-wide bg-accent text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                  >
                    {editing ? "Cancel" : "Edit Address"}
                  </button>
                </div>
                
                {editing ? (
                  <div className="p-8 bg-surface border border-border rounded-3xl mb-10 flex flex-col gap-6 premium-shadow">
                    <h4 className="text-xl font-bold text-fg mb-2">Update Shipping Address</h4>
                    {authError && (
                      <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger font-medium text-sm text-center">
                        {authError}
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-bold text-fg uppercase tracking-wide">Full Address</label>
                      <textarea
                        className="w-full px-5 py-4 rounded-xl border border-border bg-bg text-fg focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all font-medium min-h-[120px]"
                        placeholder="123 Example Street, City, Country, ZIP"
                        value={editForm.address}
                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                      />
                    </div>
                    <div className="mt-4">
                      <button
                        onClick={handleUpdateProfile}
                        className="inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-base bg-accent text-white shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/40 hover:-translate-y-1 transition-all duration-300"
                      >
                        Save Address
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 bg-surface border border-border rounded-3xl flex flex-col gap-4 premium-shadow">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <span className="text-sm font-bold text-fg uppercase tracking-wide flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-success"></span>
                        Default Shipping
                      </span>
                    </div>
                    <p className="text-fg font-medium text-lg leading-relaxed whitespace-pre-wrap">
                      {user?.address || "No address saved. Click 'Edit Address' to add one."}
                    </p>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === "Payment Methods" && (
              <div className="text-center py-20 bg-surface border border-border rounded-3xl animate-in fade-in duration-300">
                <h3 className="text-2xl font-bold mb-3 text-fg">{activeTab}</h3>
                <p className="text-muted font-medium text-lg">This section is currently under development.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
